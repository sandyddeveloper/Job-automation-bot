import os, re

emoji_pattern = re.compile(r'[\U0001F300-\U0001F6FF\U0001F900-\U0001F9FF\U00002600-\U000026FF\U00002700-\U000027BF]')

ui_dir = 'ui/src'
found = []
for root, dirs, files in os.walk(ui_dir):
    for f in files:
        if f.endswith(('.tsx', '.ts', '.css', '.json')):
            path = os.path.join(root, f)
            with open(path, 'r', encoding='utf-8') as fp:
                for line_idx, line in enumerate(fp, 1):
                    matches = emoji_pattern.findall(line)
                    if matches:
                        found.append((path, line_idx, matches, line.strip()))

if found:
    print(f'Found {len(found)} emoji occurrences:')
    for p, l, m, s in found:
        print(f'{p}:{l} -> {m} in \"{s}\"')
else:
    print('ZERO EMOJIS FOUND across all UI files! Strict icon compliance confirmed.')
