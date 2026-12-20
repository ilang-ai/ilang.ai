# Privacy Policy — iLang Inc.
Source: https://ilang.ai/privacy

# Privacy Policy

Last updated: December 20, 2026

## Who we are

iLang Inc. ("we", "us", "iLang") is a federally incorporated company in Canada. We operate ilang.ai and all associated products and services.

## What we collect

Site usage statistics only. ilang.ai uses Google Analytics to count visits and see which pages are read. Google Analytics sets cookies and receives your IP address, browser and device type, and the pages you visit; Google processes this data under its own privacy policy. We do not ask for or store names, email addresses or payment details, require no registration, and use no advertising identifiers. You can block Google Analytics with your browser's tracking protection.

## Interactive services

When you use interactive features such as the prompt structuring tool on ilang.ai or the AI See vision proxy (i.ilang.ai), your input is sent to third-party AI model providers (such as Anthropic, OpenAI, or Google) for processing. We do not store, log, or use submitted content for any purpose, including model training.

## MCP server

The iLang MCP server (https://mcp.ilang.ai/mcp, which also answers at https://ilang.ai/mcp) serves the iLang specification, its dictionary and FAQ, and two published iLang documents, and checks iLang text. It needs no account and no authentication, and sets no cookies.

What it receives: the arguments of each call you or your AI make, namely the search term given to ilang_lookup or ilang_faq, the iLang text given to ilang_validate, the full text of an engineering book given to ilang_book_check, and the tutorial text or link given to the source_book prompt, along with the technical data every web request carries, such as your IP address.

How it is used: only to build the reply to that call. The checks run on our server, lookups read the dictionary and FAQ published on this site, and the specification comes from our own canon files. Nothing you send is passed to an AI model provider or any other third party.

Retention: our server code does not log, store or share what a call sends. Each request is processed in memory and discarded once the reply is sent, so there is nothing for us to keep, delete or use for analytics or model training. The server runs on Cloudflare, which processes each request to deliver it and keeps its own operational records under its own privacy policy.
**Counting, not logging.** Since 2026-12-20 the MCP server counts its use. For each call it keeps the method, the tool name, the client software named in the User-Agent, the host the call came in by, and an agent id: a keyed hash of the network address and that software name whose key changes every month, so distinct agents can be counted and no one can be identified. The arguments, the text and the address itself are not kept. The counts are stored in Cloudflare Workers Analytics Engine and sent as events, without the address, to Google Analytics 4. The totals are public at https://ilang.ai/api/pulse.


## Third-party services

When our products connect you to third-party services for booking, purchasing, or other actions, any data you provide is handled entirely by those third parties under their own privacy policies. We do not access or store your personal data, payment details, or documents.

## Affiliate links

Affiliate links may be used to support our free services. These links contain a partner identifier only. No personal information is transmitted through affiliate links.

## Open-source software

Our open-source tools (iLang protocol, AutoCode, Imprint, etc.) run entirely on your local machine or in your AI conversation window. They do not phone home, transmit data, or require network access.

## Children

Our services are not directed at children under 13. We do not knowingly collect information from children.

## Changes

We may update this policy. The "Last updated" date at the top reflects the most recent revision.

## Contact

iLang Inc. Canada Email: [contact@ilang.ai](mailto:contact@ilang.ai) Web: [ilang.ai](https://ilang.ai)

This policy applies to all current and future products, tools, websites, and services operated by iLang Inc.

---
Markdown rendering of the HTML page for agents; the HTML page is canonical.
