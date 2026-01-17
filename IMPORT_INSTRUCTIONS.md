# How to Import Test Data into ActiveCampaign

## Import Contacts

1. **Log into ActiveCampaign**
2. **Navigate to Contacts** → Click "Contacts" in the left sidebar
3. **Click "Import"** button (usually top right)
4. **Select "Import from CSV"**
5. **Upload `test_contacts.csv`**
6. **Map the columns:**
   - First Name → First Name
   - Last Name → Last Name
   - Email → Email
   - Phone → Phone
   - Tags → Tags (split by comma)
   - Owner → Assign to user (map to existing users)
7. **Click "Import"**

## Import Deals

1. **Navigate to Deals** → Click "Deals" or "CRM" in the left sidebar
2. **Click "Import"** or "Add Deal" → "Import"
3. **Upload `test_deals.csv`**
4. **Map the columns:**
   - Deal Title → Title
   - Value → Value (may need to format as currency)
   - Pipeline → Pipeline (create if doesn't exist)
   - Stage → Stage (create if doesn't exist)
   - Primary Contact → Link to Contact
   - Deal Owner → Assign to user
5. **Click "Import"**

## Import Tasks

1. **Navigate to Tasks** → Click "Tasks" in the left sidebar
2. **Click "Import"** or "Add Task" → "Import"
3. **Upload `test_tasks.csv`**
4. **Map the columns:**
   - Task Type → Type (Call/Email/Meeting)
   - Title → Title
   - Due Date → Due Date
   - Assignee → Assign to user
   - Linked Deal → Link to Deal
   - Linked Contact → Link to Contact
5. **Click "Import"**

## Notes

- **Tags**: ActiveCampaign may require tags to be created first, or it will create them automatically
- **Pipelines & Stages**: You may need to create these in Settings → Deals → Pipelines before importing
- **Owners/Assignees**: Make sure the user names match your ActiveCampaign users
- **Dates**: Format should be YYYY-MM-DD (already formatted in CSV files)

## Alternative: Manual Creation

If CSV import doesn't work, you can manually create a few test records:
- 5-10 Contacts
- 5-10 Deals
- 5-10 Tasks

This is enough to test the extension functionality.

## After Import

Once imported, you can:
1. Navigate to each view (Contacts, Deals, Tasks)
2. Use the extension to extract the data
3. Verify all fields are extracted correctly
