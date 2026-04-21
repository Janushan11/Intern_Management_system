import sys

file_path = r'c:\Users\VICTUS\Desktop\ITPM-Project\janushan\server\models\User.js'
with open(file_path, 'r') as f:
    lines = f.readlines()

new_fields = [
    '        isFirstLogin: {\n',
    '            type: Boolean,\n',
    '            default: true,\n',
    '        },\n',
    '        isVisibleToEmployees: {\n',
    '            type: Boolean,\n',
    '            default: false,\n',
    '        },\n'
]

# Insert after industryType field
for i, line in enumerate(lines):
    if 'industryType:' in line:
        # found the field, now find the end of it
        for j in range(i + 1, len(lines)):
            if '},' in lines[j]:
                # insert after this line
                for k, nf in enumerate(new_fields):
                    lines.insert(j + 1 + k, nf)
                break
        break

with open(file_path, 'w') as f:
    f.writelines(lines)
