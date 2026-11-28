# Day 08 – BD Lead Intake & Follow-up Pipeline (n8n)

Part of my **#30DaysOfAutomation** challenge. First project of Week 2: **no-code / low-code automation with n8n**.

## The problem
I work in Business Development and Project Management. After calls, meetings and events, lead details often end up in a notebook or a chat, follow-ups get forgotten, and good opportunities go cold.

## The solution
A self-hosted **n8n** workflow. After every contact, I fill a short form, and n8n:
1. saves the lead to a **Google Sheets pipeline** (a simple CRM) with an ID, date and stage,
2. sends me a **Telegram alert** with the follow-up date and estimated value,
3. prepares a **follow-up email draft in Gmail**, ready for me to review and send.

```
New lead form ──► Prepare lead data ──► Save to pipeline ──┬─(ok)────► Alert me on Telegram ──► Has email? ──(yes)──► Draft follow-up email
                                                            └─(error)─► Alert: lead NOT saved
```


## The form
| Field | Type |
| --- | --- |
| Client name, Company | Text (required) |
| Email, Phone | Text |
| Source | Referral, Event/Conference, LinkedIn, Website, Tender/RFP, Cold outreach, Existing client |
| Service of interest | Software Development, Cybersecurity, AI & Automation, ICT Solutions, Telecom Supply & Provisioning |
| Estimated value (USD) | Number |
| Next step | Send intro email, Schedule meeting, Send proposal, Send quotation, Follow-up call |
| Follow-up date | Date (required) |
| Notes | Text area |


## What makes it reliable
- **Drafts, not sent emails:** automation prepares the follow-up, but a person always reviews before anything reaches a client
- **No lost leads:** if saving to Google Sheets fails, I get a "⚠️ Lead NOT saved" alert with the client's name
- **Leads without email still work:** an IF node skips the draft, but the lead is saved and I'm alerted
- **Required fields** (client, company, follow-up date), so no lead is saved without a follow-up plan
- Credentials are stored in n8n, never inside nodes

## Tech used
n8n (self-hosted with Docker) · Form Trigger · Edit Fields · Google Sheets · Telegram · IF · Gmail

## How to use it
1. Run n8n with Docker:
   ```bash
   docker volume create n8n_data
   docker run -d --restart unless-stopped --name n8n -p 5678:5678 \
     -e GENERIC_TIMEZONE="Asia/Hebron" -e TZ="Asia/Hebron" \
     -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n
   ```
2. In n8n: **Import from File** → `bd_lead_pipeline.json`
3. Create a Google Sheet with the columns:
   `lead_id, created, client_name, company, email, phone, source, service, est_value_usd, stage, next_step, follow_up_date, notes`
4. Replace `YOUR_SHEET_ID` and `YOUR_TELEGRAM_CHAT_ID`, and connect your Google Sheets, Gmail and Telegram credentials
5. Activate the workflow and open the form's production URL

## What I learned
- n8n basics: triggers vs actions, how data flows between nodes as items, expressions like `{{ $json.Company }}`
- How to connect Google APIs with OAuth on a self-hosted instance
- Error outputs: a failure in one node can trigger an alert instead of silently losing data
- Python vs n8n: n8n was much faster for connecting Google, Gmail and Telegram; Python is still easier for custom logic and data processing

## Next
- **Day 9:** a daily reminder of follow-ups that are due or overdue
- **Day 11:** AI writes a personalised follow-up and a first proposal outline
