path = r'E:\englead\app\dashboard\admin\content-approval\page.tsx'
with open(path, 'r') as f:
    lines = f.readlines()

# Find and replace lines 31-38 (0-indexed: 30-37)
# Line 31 (index 30): "type ContentAwaitingReviewItem = {"
# Lines 32-37: the switch statement
# Line 38: "}"

new_lines = []
i = 0
while i < len(lines):
    if i == 30 and 'type ContentAwaitingReviewItem = {' in lines[i]:
        # Replace this and the switch block with proper function
        new_lines.append('function statusBadge(status: string | null) {\n')
        new_lines.append('  switch (status) {\n')
        new_lines.append('    case "approved": return "default"\n')
        new_lines.append('    case "in_review": return "secondary"\n')
        new_lines.append('    case "draft": return "outline"\n')
        new_lines.append('    default: return "outline"\n')
        new_lines.append('  }\n')
        new_lines.append('}\n')
        # Skip the old lines (31-38, 0-indexed 30-37)
        i = 38
    else:
        new_lines.append(lines[i])
        i += 1

with open(path, 'w') as f:
    f.writelines(new_lines)
print('Done')
