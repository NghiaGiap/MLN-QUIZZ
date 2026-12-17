"""Build the ITE302c question bank from the provided Quizlet PDF, without explanations."""
import hashlib
import json
import re
import sys
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/reference/ITE.pdf'
LINE_REPAIRS = {
    '57': {
        "The American Medical d. Association's definition of AI as augmented intelligence":
        "d. The American Medical Association's definition of AI as augmented intelligence",
    },
}


def join_lines(lines):
    text = '\n'.join(lines)
    # The source uses end-of-line hyphens inside words (all 46 distinct pairs checked).
    text = re.sub(r'([A-Za-z])-\n([a-zA-Z])', r'\1\2', text)
    return re.sub(r'\s+', ' ', text).strip()


def extract(source):
    with fitz.open(source) as document:
        fragments = []
        for page_no, page in enumerate(document, 1):
            for line in page.get_text().splitlines():
                text = line.strip()
                if not text or text == 'ITE302c- course 1-6 (đầy đủ)' or 'trực tuyến tại https://quizlet.com/' in text or re.fullmatch(r'\d+ / \d+', text):
                    continue
                fragments.append((page_no, text))
        starts = []
        for i, (_, text) in enumerate(fragments):
            match = re.match(r'^(\d+)\.(?:\s|$)', text)
            if match and int(match[1]) == len(starts) + 1:
                starts.append(i)
        if len(starts) != 240:
            raise ValueError(f'Expected 240 sequential cards, found {len(starts)}')
        questions, pages = [], {}
        for offset, start in enumerate(starts):
            end = starts[offset + 1] if offset + 1 < len(starts) else len(fragments)
            card_id = str(offset + 1)
            pages[card_id] = fragments[start][0]
            lines = [text for _, text in fragments[start:end]]
            inline_answer = re.sub(r'^\d+\.\s*', '', lines.pop(0))
            answer = inline_answer or lines.pop(0)
            if not re.fullmatch(r'[A-Ea-e]+', answer):
                raise ValueError(f'Invalid answer column at {card_id}: {answer!r}')
            lines = [line for line in lines if not re.fullmatch(r'\d+(?:\s*/\s*\d+)?\s+points?', line) and not re.fullmatch(r'(?:Question \d+|\d+\.)', line)]
            lines = [LINE_REPAIRS.get(card_id, {}).get(line, line) for line in lines]
            stem, options = [], []
            for line in lines:
                match = re.match(r'^([A-Ea-e])\s*\.\s*(.*)', line)
                if match:
                    key = match[1].upper()
                    if key != chr(65 + len(options)):
                        raise ValueError(f'Unexpected option {key} in {card_id}')
                    options.append({'key': key, 'lines': [match[2]]})
                elif options:
                    options[-1]['lines'].append(line)
                else:
                    stem.append(line)
            question = {
                'id': card_id,
                'question': join_lines(stem),
                'options': [{'key': o['key'], 'text': join_lines(o['lines'])} for o in options],
                'correct': list(answer.upper()),
            }
            keys = [o['key'] for o in question['options']]
            if not question['question'] or not 2 <= len(keys) <= 5 or not all(o['text'] for o in question['options']) or len(set(question['correct'])) != len(question['correct']) or not set(question['correct']).issubset(keys):
                raise ValueError(f'Incomplete card {card_id}: {question}')
            questions.append(question)

        # Independently compare answers against PDF words in the left answer column.
        column_answers = []
        for page in document:
            column_answers.extend(word[4].upper() for word in page.get_text('words')
                                  if 52 <= word[0] <= 56 and re.fullmatch(r'[A-Ea-e]+', word[4]))
        if column_answers != [''.join(q['correct']) for q in questions]:
            raise ValueError(f'Answer-column verification failed ({len(column_answers)} words)')
        report = {
            'course': 'ITE302c', 'sourceFile': Path(source).name,
            'sourceSha256': hashlib.sha256(Path(source).read_bytes()).hexdigest(),
            'pageCount': len(document), 'questionCount': len(questions),
            'singleAnswerCount': sum(len(q['correct']) == 1 for q in questions),
            'multipleAnswerCount': sum(len(q['correct']) > 1 for q in questions),
            'answerColumnVerified': True, 'questionPages': pages,
            'formatCorrections': {'57': 'Move the misplaced d. option marker to the start of its line; preserve answer D and the option wording.'},
        }
        return questions, report


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else SOURCE
    bank, report = extract(source)
    write_json(ROOT / 'src/data/questions.json', bank)
    write_json(ROOT / 'data/ite-content-report.json', report)
    print(f"Built {len(bank)} ITE questions: {report['singleAnswerCount']} single, {report['multipleAnswerCount']} multiple; all answer keys verified against the PDF answer column.")
