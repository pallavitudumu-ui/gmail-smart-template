/*
# Insert Sample Templates

1. New Data
- Insert 6 sample email templates across different categories
- Each template includes dynamic variables ({{name}}, {{company}}, etc.)
- Templates showcase best practices for email composition

2. Categories covered
- Job Applications (2 templates)
- Follow-ups (1 template)
- Networking (1 template)
- Scheduling (1 template)
- Thank You (1 template)
*/

INSERT INTO templates (title, subject, body, category_id, variables, tags) VALUES
(
  'Job Application Follow-up',
  'Following up on my application for {{position}} at {{company}}',
  'Hi {{hiring_manager_name}},

I hope this email finds you well. I wanted to follow up on my application for the {{position}} role at {{company}} that I submitted on {{application_date}}.

I remain very interested in this opportunity and would love to discuss how my background in {{your_background}} could contribute to your team''s success. I understand that reviewing applications takes time, and I appreciate your consideration.

Please let me know if you need any additional information from me. I look forward to hearing from you.

Best regards,
{{your_name}}
{{your_email}}
{{your_phone}}',
  (SELECT id FROM categories WHERE name = 'Job Applications' LIMIT 1),
  '[{"name": "position", "label": "Position"}, {"name": "company", "label": "Company"}, {"name": "hiring_manager_name", "label": "Hiring Manager Name"}, {"name": "application_date", "label": "Application Date"}, {"name": "your_background", "label": "Your Background"}, {"name": "your_name", "label": "Your Name"}, {"name": "your_email", "label": "Your Email"}, {"name": "your_phone", "label": "Your Phone"}]',
  ARRAY['job', 'follow-up', 'application']
),
(
  'Initial Job Inquiry',
  'Application for {{position}} - {{your_name}}',
  'Dear {{hiring_manager_name}},

I am writing to express my strong interest in the {{position}} role at {{company}}. With {{years_experience}} years of experience in {{field}}, I am confident that my skills and passion align well with your team''s needs.

In my current role at {{current_company}}, I have successfully {{key_achievement}}. I am excited about the opportunity to bring my expertise in {{skill_area}} to {{company}} and contribute to {{company_goal}}.

I would welcome the chance to discuss how I can add value to your team. Thank you for your time and consideration.

Best regards,
{{your_name}}
{{your_linkedin}}',
  (SELECT id FROM categories WHERE name = 'Job Applications' LIMIT 1),
  '[{"name": "position", "label": "Position"}, {"name": "your_name", "label": "Your Name"}, {"name": "hiring_manager_name", "label": "Hiring Manager Name"}, {"name": "years_experience", "label": "Years of Experience"}, {"name": "field", "label": "Field"}, {"name": "company", "label": "Company"}, {"name": "current_company", "label": "Current Company"}, {"name": "key_achievement", "label": "Key Achievement"}, {"name": "skill_area", "label": "Skill Area"}, {"name": "company_goal", "label": "Company Goal"}, {"name": "your_linkedin", "label": "Your LinkedIn"}]',
  ARRAY['job', 'application', 'intro']
),
(
  'Meeting Follow-up',
  'Follow-up: {{meeting_topic}} Discussion',
  'Hi {{recipient_name}},

Thank you for taking the time to meet with me {{meeting_date}} to discuss {{meeting_topic}}. I found our conversation very valuable and wanted to follow up on a few key points.

As we discussed:
{{action_items}}

Please let me know if I have missed anything or if you have any questions. I look forward to our continued collaboration.

Best,
{{your_name}}',
  (SELECT id FROM categories WHERE name = 'Follow-ups' LIMIT 1),
  '[{"name": "recipient_name", "label": "Recipient Name"}, {"name": "meeting_date", "label": "Meeting Date"}, {"name": "meeting_topic", "label": "Meeting Topic"}, {"name": "action_items", "label": "Action Items"}, {"name": "your_name", "label": "Your Name"}]',
  ARRAY['follow-up', 'meeting', 'action-items']
),
(
  'LinkedIn Connection Request Follow-up',
  'Great connecting with you, {{name}}!',
  'Hi {{name}},

It was a pleasure connecting with you! I came across your profile and was impressed by your work in {{their_field}} at {{their_company}}.

I''m currently focused on {{your_focus}} and would love to stay in touch. I noticed we share an interest in {{shared_interest}}, and I''d be happy to chat more about that or any other topics.

Feel free to reach out if there''s anything I can help with. Looking forward to staying connected!

Best regards,
{{your_name}}',
  (SELECT id FROM categories WHERE name = 'Networking' LIMIT 1),
  '[{"name": "name", "label": "Name"}, {"name": "their_field", "label": "Their Field"}, {"name": "their_company", "label": "Their Company"}, {"name": "your_focus", "label": "Your Focus"}, {"name": "shared_interest", "label": "Shared Interest"}, {"name": "your_name", "label": "Your Name"}]',
  ARRAY['networking', 'linkedin', 'connection']
),
(
  'Meeting Scheduling Request',
  'Scheduling: {{meeting_purpose}}',
  'Hi {{recipient_name}},

I hope this email finds you well. I would like to schedule a meeting to discuss {{meeting_purpose}}.

I am available during the following times:
{{available_times}}

Please let me know which time works best for you, or feel free to suggest an alternative. The meeting should take approximately {{duration}}.

Looking forward to our conversation.

Best regards,
{{your_name}}',
  (SELECT id FROM categories WHERE name = 'Scheduling' LIMIT 1),
  '[{"name": "recipient_name", "label": "Recipient Name"}, {"name": "meeting_purpose", "label": "Meeting Purpose"}, {"name": "available_times", "label": "Available Times"}, {"name": "duration", "label": "Duration"}, {"name": "your_name", "label": "Your Name"}]',
  ARRAY['scheduling', 'meeting', 'calendar']
),
(
  'Thank You After Interview',
  'Thank you for the interview - {{position}} role',
  'Dear {{interviewer_name}},

Thank you so much for taking the time to interview me for the {{position}} role at {{company}} on {{interview_date}}. I truly enjoyed our conversation and learning more about {{topic_discussed}}.

I am particularly excited about {{excitement_reason}}, and I believe my experience with {{relevant_skill}} would allow me to contribute meaningfully from day one.

I remain very interested in this opportunity and look forward to hearing from you. Please don''t hesitate to reach out if you need any additional information.

Thank you again for your consideration.

Best regards,
{{your_name}}',
  (SELECT id FROM categories WHERE name = 'Thank You' LIMIT 1),
  '[{"name": "interviewer_name", "label": "Interviewer Name"}, {"name": "position", "label": "Position"}, {"name": "company", "label": "Company"}, {"name": "interview_date", "label": "Interview Date"}, {"name": "topic_discussed", "label": "Topic Discussed"}, {"name": "excitement_reason", "label": "Excitement Reason"}, {"name": "relevant_skill", "label": "Relevant Skill"}, {"name": "your_name", "label": "Your Name"}]',
  ARRAY['thank-you', 'interview', 'appreciation']
)
ON CONFLICT DO NOTHING;