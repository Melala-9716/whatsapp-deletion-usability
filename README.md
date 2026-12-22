# WhatsApp Message Deletion Usability Study

A university Human-Computer Interaction project: **Improving the Usability of WhatsApp's Message Deletion Interaction**.

This is an experimental prototype, not an official WhatsApp product.

## Designs compared

- **Original WhatsApp:** Delete for me, Delete for everyone and Cancel, with no explanations.
- **Proposed design:** clearer options with descriptions, plus a confirmation before deleting for everyone.

Both designs offer a 5-second Undo after "Delete for me".

## Features

- Interactive prototypes of both designs
- Anonymous voting, limited to one vote per browser
- Live vote totals after submitting
- Passcode-protected researcher page with CSV export and reset

## Built with

HTML, CSS, vanilla JavaScript and Supabase.

## Setup

1. Create a Supabase project.
2. In the SQL Editor, open `supabase.sql`, replace `CHANGE-THIS-PASSCODE` in both places and run it. Do not commit your real passcode.
3. Put your project URL and anon (or publishable) key at the top of `script.js`. Never use the secret or service_role key.
4. Deploy `index.html`, `style.css` and `script.js`.

## How to take part

1. Press **Start**.
2. Delete the message in both designs.
3. Answer the questions and press **Submit**.

## Researcher access

Press **Researcher** and enter your passcode to view responses, export a CSV or reset the data.

## Limitations

- Someone can vote again using another browser, private mode or after clearing browser data.
- Participants see both designs in the same order, which may influence their choice.
- The proposed design combines two changes, so their separate effects cannot be measured.
- Vote totals are shown after submitting, so later participants could see earlier results.