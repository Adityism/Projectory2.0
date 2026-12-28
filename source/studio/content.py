# Launch content. Subsequent changes are managed through the editorial dashboard.
projects = [
    (
        "bluarmor",
        "BluArmor",
        "Commerce",
        "One rewards campaign, two ways to sign in.",
        "bluarmor",
        "Archived campaign interface · 2025 · Source render",
        [
            ("blu", "BluArmor sign-in screen for the 2025 rider promotion"),
            ("blu3", "Narrow-screen version of the sign-in page"),
        ],
        """The offer came with conditions
A rider trading in an old intercom needed to know which models qualified, how long the offer lasted and what evidence to send. All of that had to fit on the same screen as the first step.

Two ways in
The React app reads where a visit originated. Someone opening a link in a browser gets a sign-in step. Someone entering through the app follows a separate webview route. Both routes can reuse the campaign layout.

What the screen shows
The desktop page pairs the helmet with eligibility details. On a phone, the offer and three steps take priority. The images show the original sign-in component rendered offline. The promotion has ended.""",
    ),
    (
        "recall",
        "Recall",
        "Software",
        "Which policy applied on the day a decision was made?",
        "recall-agent-memory",
        "Research software · Original research interface",
        [
            ("comparison", "Comparing policy search results side by side"),
            ("evidence", "Inspecting a policy record"),
            ("desktop", "Recall answers a question at two points in time"),
            ("benchmark", "Benchmark explorer"),
        ],
        """A newer email can contain an older rule
In the research example, Maya can approve spending in January. A signed policy puts Ravi in charge in March. A week later, someone forwards the January email. Sorting messages by date puts the wrong name first.

Two dates and one question
Recall separates the day a rule took effect from the day it was recorded. It checks which source had authority on the requested date. Asking about February and March in the same conversation produces two answers with separate citations.

A record people can inspect
Open the evidence to see which document governed the answer. The comparison view lets a reviewer trace a change between runs. These screens document the research version with a fictional policy collection. The current account workspace has a different layout.""",
    ),
    (
        "agra-diesel",
        "Agra Diesel Engineering Works",
        "Web",
        "From a local search to a generator repair call.",
        "agra-diesel",
        "Business website · Desktop and mobile source renders",
        [
            ("agra", "Agra Diesel repair and parts homepage"),
            ("agra2", "Repair, servicing and spare parts on the services page"),
            ("agra3", "Mobile view of the Agra Diesel homepage"),
        ],
        """When the power goes out
A factory manager who needs a generator repaired has a short list of questions. Does this workshop serve Agra? Can it handle my engine? How quickly can I reach someone?

The page answers in that order
The city and repair service appear in the page title and main heading. Visitors can browse servicing, repairs and replacement parts, then call directly or share a photo on WhatsApp. On mobile the phone action is close to the initial description.

A practical measure of success
A future review could pair search queries with call taps and actual repair enquiries. The captures document the interface and contact paths. No search position or sales outcome is claimed.""",
    ),
    (
        "finlin",
        "Finlin",
        "Commerce",
        "A storefront with separate journeys for shoppers and operators.",
        "finlin",
        "Commerce application · Archived portfolio capture",
        [("finlin", "Finlin storefront landing page from the portfolio archive")],
        """Two jobs in one store
A shopper needs to find an item, save it and come back later. The store operator needs a way to manage the products and review orders. Finlin groups those journeys in separate parts of the application.

What sits behind the storefront
The React code separates product details, wishlist, cart, checkout and order history. An authentication check precedes protected routes. Administrative views include product editing and order management.

Returning to the store
A wishlist and a basket express different intentions. Someone comparing sizes should be able to save a jacket without adding it to the checkout total. That distinction carries through the two routes.""",
    ),
]
services = [
    (
        "brand-identity",
        "Brand identity",
        "Design",
        "Make a business recognisable on a shopfront, a phone screen and a sales proposal.",
        "We collect what customers already recognise and compare it with the audience you want to reach. An identity for a regional manufacturer has to work on a machine plate as well as a website.",
        "We test two directions against actual uses, refine lettering and colours, then try the mark at favicon size and in one colour.",
        "Logo files, typography licences, colour and contrast specifications, brand guidelines and templates for your team.",
        "Can we keep our mark?",
        "Yes. We can start by repairing spacing, drawing scalable artwork and creating rules around an existing mark.",
        "",
    ),
    (
        "ui-ux-design",
        "Product & UX design",
        "Design",
        "Find where people get stuck and make the next action clear.",
        "Start with one task, such as checking an order or approving a refund. Observe the steps people take, including work they do outside the product.",
        "We prototype the shortest sensible journey and test errors, loading, empty screens and keyboard navigation alongside the happy path.",
        "A tested prototype, responsive layouts, component specifications and a prioritised list of usability fixes.",
        "Can you work with an existing engineering team?",
        "We document states and review the implementation with your developers before release.",
        "recall",
    ),
    (
        "website-development",
        "Website development",
        "Engineering",
        "We design and develop fast, mobile-friendly business websites with search-friendly pages and forms connected to your sales team.",
        "We use customer questions, search terms and your strongest work to decide which pages deserve a place in the navigation.",
        "Design and code come together on one representative page first. Then we roll out the other templates, migrate content and check forms on real devices.",
        "Responsive pages, an editor, redirect map, performance checks and a handover session.",
        "Will we be able to edit it?",
        "We agree on which sections your team will own and give editors access to those fields.",
        "agra-diesel",
    ),
    (
        "custom-software",
        "Custom software",
        "Engineering",
        "Replace the spreadsheet, inbox and manual handoffs behind a recurring job.",
        "We follow one record from intake to completion and identify who can view, edit and approve it.",
        "Start with one working workflow. Test it against awkward cases such as duplicate requests, conflicting updates and missing documents before moving data.",
        "An application, permissions, integrations, deployment instructions and a maintenance plan.",
        "Can you connect existing systems?",
        "We check available APIs, export formats and access controls before estimating integration work.",
        "recall",
    ),
    (
        "mobile-apps",
        "Mobile applications",
        "Engineering",
        "Put the tasks people do away from a desk within reach.",
        "We look at connection quality, camera use, notifications and the devices people carry before choosing web, cross-platform or native delivery.",
        "We test a critical task on smaller screens, then handle permissions, interrupted sessions and recovery after a lost connection.",
        "App builds, device testing, release preparation and an update process.",
        "Do we need an app store release?",
        "Only when the product needs distribution or capabilities a mobile website cannot provide.",
        "",
    ),
    (
        "ecommerce",
        "E-commerce development",
        "Engineering",
        "Help shoppers choose the right item and give the operations team reliable order records.",
        "We map catalogue structure, variants, stock rules, payment methods and shipping zones. A clear product model prevents surprises at checkout.",
        "We build the product and checkout journey, test failed payments and refunds in a sandbox, and document how staff fulfil an order.",
        "Storefront, catalogue setup, checkout integration, order tools and event tracking.",
        "Can we migrate from another store?",
        "We review exports, redirects, account continuity and order history before switching traffic.",
        "finlin",
    ),
    (
        "saas-mvp",
        "SaaS & MVP development",
        "Engineering",
        "Launch a first release around one task customers will return to.",
        "We define a user, the job they need to finish and a signal that tells us the product helped. Features outside that loop go into a later release.",
        "We build the core task with sign-in, account separation, support access and instrumentation. Pilot feedback shapes the next iteration.",
        "A deployed release, source handover, onboarding flow and a backlog ranked by what the pilot revealed.",
        "When does billing come in?",
        "If payment is the question being tested, billing belongs in the pilot. Otherwise a manual pilot can be enough.",
        "",
    ),
    (
        "seo",
        "Search engine optimisation (SEO)",
        "Growth",
        "Our SEO services cover technical audits, local search and landing pages. We track which searches lead to enquiries.",
        "We inspect crawl coverage, existing search queries and how pages turn visits into enquiries. We separate indexing issues from content gaps.",
        "We repair technical issues, assign a purpose to each landing page and improve internal links. Reporting connects search visibility to actions that matter.",
        "A technical audit, prioritised fixes, content briefs and a reporting baseline.",
        "Can you guarantee a ranking?",
        "No agency controls rankings. We agree on measurable actions and track changes in impressions, clicks and qualified leads.",
        "agra-diesel",
    ),
    (
        "local-seo",
        "Local SEO",
        "Growth",
        "Make it easy to find your business, check its service area and call the right branch.",
        "We check the business name, address, opening hours and categories wherever customers find them. Inconsistent hours can cost a visit.",
        "We organise local service pages around genuine locations, add relevant business information and create a process for responding to real reviews.",
        "Profile corrections, local landing pages, structured data and a plan for tracking calls and directions.",
        "Do we need a page for every city?",
        "Only when each location has distinct services or evidence. Duplicate location pages offer little help.",
        "agra-diesel",
    ),
    (
        "content-strategy",
        "Content strategy",
        "Growth",
        "Turn the questions your sales team answers every week into useful pages.",
        "We group sales calls, support questions and search queries by what someone needs to decide.",
        "Each brief pairs a question with an expert, an example and a next action. We plan updates alongside new material.",
        "Topic map, publishing calendar, sample briefs, editorial guidelines and a review schedule.",
        "Who approves technical claims?",
        "We nominate an internal subject expert and keep review status alongside each draft.",
        "finlin",
    ),
    (
        "conversion",
        "Conversion optimisation",
        "Growth",
        "Understand why interested visitors stop short of contacting you or completing checkout.",
        "We trace a single journey from arrival to completion, looking for slow screens, unexpected costs and fields people cannot answer.",
        "We confirm instrumentation first. Then we test a specific change and track enquiry quality or refunds alongside the headline number.",
        "Journey review, event definitions, prioritised experiments and a record of decisions.",
        "What if we have little traffic?",
        "We use interviews and observed task completion until there is enough traffic for a meaningful split test.",
        "",
    ),
    (
        "ai-agents",
        "AI agents",
        "Automation",
        "Help teams find a source, draft a response or route a request for review.",
        "We choose one bounded task and identify the documents the assistant is allowed to use. We agree when it should hand off to a person.",
        "We test on real questions with sensitive data removed. Each release is checked against outdated documents, ambiguous requests and missing evidence.",
        "An assistant, source connections, evaluation examples, review controls and a cost estimate.",
        "Can an agent take actions?",
        "Where appropriate, we limit permissions and require explicit approval for consequential steps.",
        "recall",
    ),
    (
        "social-media-automation",
        "Social media automation",
        "Automation",
        "Build a publishing calendar around the way your brand actually speaks.",
        "Bring approved posts, upcoming launches, brand guidelines and examples of language to avoid. We use them to define an editorial brief.",
        "We connect the calendar to a draft queue. A designated editor reviews the copy and artwork before an approved post reaches the scheduler. Failed posts are flagged.",
        "Brand rules, draft templates, approval stages, authorised publishing connections and reporting.",
        "Which networks are supported?",
        "We check each account type and platform API before promising automatic publishing. Manual review remains available.",
        "",
    ),
    (
        "business-automation",
        "Business process automation",
        "Automation",
        "We automate lead routing, CRM updates and follow-ups across your website, inbox and business software.",
        "We time the work, list its triggers and check which decisions require judgement. A process that changes every week may need simplification first.",
        "We connect the systems, prevent duplicate writes and create a queue for records that need help. A small parallel run catches gaps.",
        "Workflow, exception handling, run logs, operating guide and a before-and-after measurement plan.",
        "How do we estimate savings?",
        "Use task volume, time per task and the proportion that can safely run without intervention. Include review and maintenance costs.",
        "tallyo",
    ),
    (
        "whatsapp",
        "WhatsApp automation",
        "Automation",
        "Move opted-in enquiries and service updates into a conversation your team can manage.",
        "We separate customer-initiated support from outbound notifications and document where customers give permission.",
        "We configure official business messaging, approved templates where needed, opt-outs and a clear route to a human operator.",
        "Conversation flows, template preparation, CRM handoff and delivery monitoring.",
        "Can we use our current number?",
        "Eligibility depends on your business account and provider. We check coexistence or migration options first.",
        "",
    ),
    (
        "crm",
        "CRM integrations",
        "Automation",
        "Give every enquiry an owner and a next action.",
        "We map lead sources, duplicate records, assignment rules and the fields sales staff actually need.",
        "We test form submissions, retries, contact matching and stage changes. Failed imports stay visible for manual review.",
        "Connected forms, field mapping, ownership rules, reminders and a pipeline report.",
        "Do we have to switch CRM?",
        "Usually we can build on your current system if it exposes the right APIs or exports.",
        "",
    ),
]
articles = [
    (
        "brand-voice",
        "Teach your social calendar when to stop",
        "Automation",
        "A post can be perfectly on brand and still make a promise the business can’t keep. Here’s how to catch it before it goes live.",
        """Keep the edits
Pick three published captions. Put each beside the draft your editor received. Underline what changed. Look for small decisions about words, evidence and timing. These are the rules a scheduling tool cannot infer from a colour palette.

Make the rules specific
Take a repair shop that keeps getting enquiries about response times. A draft says “back up and running in minutes”. The editor replaces it with “send a photo of the nameplate so we can check the part before we leave.” Save that pair as a writing example. It tells the writer which promise to avoid and what to ask for instead.

Who can say “today”?
At 9 am the workshop has room for two more calls. At 11 am both slots fill. A post promising same-day repairs is due at noon. The wording passed review yesterday, but nobody checked capacity this morning.
Give the dispatcher one small decision. Before the post goes out, they can confirm availability or choose the version that asks for a fault code. If nobody answers, hold the post. Record who made the call alongside the approved wording.

Build a stop button
Give each scheduled post an owner, a source for factual details and an expiry date for any offer. When someone changes the copy after approval, return the item to review. Keep a way to pause the entire queue if stock runs out.

Review the first month
Count how many posts the editor accepted on the first pass. Ask which corrections kept repeating. Change one rule and compare the next batch. A shorter review with fewer factual mistakes is a useful sign that the workflow is learning from the team.""",
        "social-media-automation",
    ),
    (
        "custom-or-off-the-shelf",
        "Have you outgrown your spreadsheet?",
        "Engineering",
        "Follow one record across a workday before commissioning software.",
        """Watch a handoff
Ask an operator to walk through the last order that needed a correction. Where did they learn about it? Which cells did they edit? Who else needed a message? The difficult part is often coordinating the change across people.

Try the smallest fix
If three colleagues use three names for the same stage, a dropdown and a named owner might solve the issue. Try it for a week. If each change still needs to update another system and preserve the old value, investigate a workflow tool or an integration.

Follow a partial refund
Take an order for four chairs. Two arrive damaged and the buyer agrees to keep the other two. Copy the order to a test sheet. Ask one colleague to start the return and another to update dispatch.
Now try to answer two questions from the record alone. Which two chairs are on the way back? Has the refund already gone through? If the only way to find out is to read yesterday’s chat, write down the exact information that went missing. Those fields belong in your software brief.

Price the exceptions
A common mistake is estimating from the smoothest order. Include partial refunds, duplicate contacts, cancellations after dispatch and missing stock. For each exception write down who has the authority to resolve it and what needs to be logged.

Choose a pilot
Build one slice of the process for one team. Keep a way to export records and return to the old process. Compare the time spent on corrections and the number of unresolved items at the end of the day.""",
        "custom-software",
    ),
    (
        "local-search",
        "The call after a local search",
        "Growth",
        "A practical mobile test for a service business that depends on incoming calls.",
        """Begin with a real request
Imagine a generator has stopped at a factory in Agra. The caller has the model number and a photograph. Open the business website on a phone with one hand. Can you tell whether the company handles repairs in that city?

Check the next action
If photos help diagnose an issue, offer a messaging link near the phone number. State what to send. If calls are answered during certain hours, show them. Test the links on a phone instead of relying on the desktop preview.

Look for the wrong entrance
Start a second test from the business listing on Maps. A repair team may visit factories across the city while its registered office accepts no walk-ins. Directions to the office will waste a visitor’s trip. Check that the listing, service area and landing page describe the same arrangement.
Give a colleague the phone and ask them to arrange the repair. Listen for the first question they have to ask you. Put the answer beside the action where they got stuck.

Trace the enquiry
Count taps on each action separately. A tap can open a dialler that the visitor closes. Ask the team answering calls to record how many were relevant and what question came first. Compare that log with search queries over the same period.

Update one page
If people repeatedly ask whether a particular engine is supported, add a short answer and a real example of the repair. A specific answer can be more useful than another general location page.""",
        "local-seo",
    ),
    (
        "recall-policy",
        "When the newest email has the wrong answer",
        "Engineering",
        "A policy change reveals a trap in sorting search results by date.",
        """Write the timeline first
In the Recall research example, Maya is the approver in January. Ravi takes over on March 1. On March 10 someone forwards the January policy. A search that simply prefers the newest message can now give precisely the wrong answer.

Separate the dates
Keep the date a document was received separate from the date a rule became effective. A correction can even arrive after the period it applies to. Record the relationship between a policy and its replacement.

Test both questions
Ask “who approves this now?” and “who could approve it on February 20?” in one conversation. A useful system answers Ravi and Maya respectively. Inspect both citations. The document should cover the date in question and come from the right authority.

Test the midnight boundary
Give the replacement a precise start time of March 1 at midnight in India. Ask who could authorise a payment at 6:29 pm UTC on February 28 in a non-leap year. Then move the timestamp forward one minute. The answers should change from Maya to Ravi.
Store the timezone with the effective date. Otherwise a test that passes in the office can fail on a server running in UTC, even when the search index contains both policies.

Change the evidence
Remove the replacement policy and rerun the test. An honest system should explain what it cannot establish. That failure case deserves a place next to the successful example in every release check.""",
        "ai-agents",
    ),
    (
        "crm-handoff",
        "What happens after someone clicks Submit?",
        "Automation",
        "How to test the gap between an enquiry form and the sales inbox.",
        """Start with one identifiable test
Use a test environment and a mailbox you control. Submit a project brief containing an ampersand and a line break. Follow the record into the database, the sales queue and the confirmation email.

Simulate an outage
Disconnect the test mail transport. A saved enquiry should remain available even when the notification fails. The delivery queue should show what failed and when it will retry. Avoid asking a customer to send the same brief again.

Submit the same brief twice
Imagine the server saves a lead just as the visitor loses signal. The browser gets no receipt, so the visitor taps Send again. Give the original submission a reference and keep it for the retry. In the sales queue you should see one brief and one follow-up task.
Now send a different brief from the same email address. That one deserves a separate record. Teams that use the sender’s address as the only duplicate check can quietly lose a second job.

Assign the next step
Give each record a status, owner and follow-up date. Look at the oldest unassigned record each morning. A dashboard of total leads hides a single unanswered enquiry.

Check deletion
Once the test is finished, remove the record and the messages generated by it. Repeat the exercise whenever a form field or a routing rule changes.""",
        "crm",
    ),
    (
        "listing-review",
        "One word that changes what you sell",
        "Growth",
        "A water-resistant label and a waterproof bottle are two very different promises. A catalogue review should catch that difference.",
        """Keep the source in view
A suggested title can read beautifully while changing a pack size. Put the original listing next to the proposed version. Review numbers, materials, compatibility and included accessories first.

Separate claims from style
Keep a reference sheet for the facts the merchant can support. If a product is described as water resistant, a suggestion to call it waterproof needs evidence. Reject the change until someone verifies the specification.

Count what arrives in the box
Try a listing that reads “500 ml steel bottle, two lids”. A shorter title, “Steel bottle set of two”, fits the space on the collection page but changes the order a customer expects. Write “500 ml steel bottle with two lids” and move the finish into the colour selector.
Open the item on a narrow phone, add it to the basket and read the confirmation. Check the quantity in all three places. A correct product description cannot fix an ambiguous order receipt.

Save each comparison
Save the old and new copy against the same product identifier. Keeping earlier drafts makes it easier to check why a phrase changed and restore useful details after a revision.

Measure carefully
Record the publication date and changes to price, stock and promotions. A change in conversion during a sale cannot be attributed to the title alone.""",
        "content-strategy",
    ),
]
tools = [
    (
        "content-planner",
        "Social content planner",
        "Automation",
        "Turn a product detail into editable social captions and export a weekly plan.",
    ),
    (
        "savings",
        "Automation savings calculator",
        "Operations",
        "Compare labour saved with review time, fees and setup costs.",
    ),
    (
        "brief",
        "Project brief builder",
        "Planning",
        "Write a scope your team can share and download as a text file.",
    ),
    (
        "seo",
        "On-page SEO audit",
        "Growth",
        "Inspect titles, descriptions, headings, canonical links and images in your page source.",
    ),
    (
        "health",
        "Website health check",
        "Engineering",
        "Find accessibility and loading risks in an HTML export.",
    ),
    (
        "technology",
        "Technology checker",
        "Engineering",
        "Identify visible framework and platform clues in a saved web page.",
    ),
]
