---
"menhir": patch
---

Prompt Input takes attachments: files a person picks with the new Attach part, pastes or drops on the Root, shown by Attachments, Attachment and AttachmentRemove with image previews and announcements, limited by accept, maxSize and maxFiles, and sent as onSubmit's files. onSubmit now receives { text, files }; an app without the attachment parts bundles none of them
