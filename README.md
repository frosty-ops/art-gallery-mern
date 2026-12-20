# Art Gallery: Exhibition Booking App

A full-stack MERN web app where galleries post exhibition slots and artists apply to show their artworks. The gallery then approves or rejects each application.

Built as the practical assessment for the Software Developer Intern position at Frigga Cloud.

## The problem it solves

Emerging artists often have no easy way to get their work into exhibitions, and small galleries handle submissions through Instagram DMs, emails and WhatsApp. That leads to lost applications and double-booked dates. This app puts the whole process in one place: galleries post open dates, artists apply with their artworks, and the app prevents conflicts automatically.

## Features

**For artists**
- Register and log in
- Add, edit and delete their own artworks (title, medium, price, description, image link)
- Browse upcoming exhibition slots
- Apply to a slot with selected artworks and a message
- Track the status of each application (pending, approved, rejected)

**For galleries**
- Register and log in
- Create exhibition slots (title, dates, maximum number of artworks)
- See the applications for each of their slots, with the artist details and artwork pictures
- Approve or reject applications

**Rules the app enforces (validations)**
- A gallery cannot create two slots with overlapping dates
- A slot cannot start in the past, and its end date must be after its start date
- An artist cannot apply to the same slot twice
- An artist can only submit their own artworks
- A slot cannot get more approved artworks than its maximum
- Only the gallery that owns a slot can see its applications and decide on them
- Each application can be approved or rejected only once
- Artists can edit and delete only their own artworks
- Passwords are stored hashed (bcrypt), and pages and APIs are protected by login and role

## Technologies used

| Part | Technology |
|---|---|
| Database | MongoDB (Atlas) with Mongoose |
| Backend | Node.js and Express.js |
| Frontend | React.js (Vite), React Router, Axios |
| Login | JSON Web Tokens (JWT) and bcryptjs |
| AI tool | Code0 (CodeZero) VS Code extension |

## Application architecture

```text
React app (client, port 5173)
        |  HTTP requests with the login token (Axios)
        v
Express API (server, port 5000)
        |  route -> middleware (login and role checks) -> controller
        v
MongoDB Atlas (users, artworks, exhibitionslots, applications)
```

**Folder structure**

```text
art-gallery-mern
├── server
│   ├── config        database connection
│   ├── controllers   the logic for each feature
│   ├── middleware    login check, role check, error handler
│   ├── models        MongoDB blueprints (User, Artwork, ExhibitionSlot, Application)
│   ├── routes        API endpoints
│   └── server.js     starts the server
└── client
    └── src
        ├── components   reusable parts (artwork manager, slot browser, and so on)
        ├── context      login state shared by all pages
        ├── pages        Login, Register, Artist and Gallery dashboards
        └── api.js       the one place that talks to the backend
```

**Data models**

| Collection | Main fields |
|---|---|
| User | name, email, hashed password, role (artist or gallery) |
| Artwork | artist, title, medium, price, description, imageUrl |
| ExhibitionSlot | gallery, title, description, startDate, endDate, maxArtworks |
| Application | artist, slot, artworks, message, status (unique per artist and slot) |

**API endpoints**

| Method | Endpoint | Who | What it does |
|---|---|---|---|
| POST | /api/auth/register | anyone | Create an account |
| POST | /api/auth/login | anyone | Log in and get a token |
| GET, POST | /api/artworks | artist | List own artworks, add an artwork |
| PUT, DELETE | /api/artworks/:id | artist (owner) | Edit or delete an artwork |
| GET | /api/slots | any logged-in user | See upcoming slots |
| POST | /api/slots | gallery | Create a slot |
| GET | /api/slots/mine | gallery | See own slots |
| POST | /api/applications | artist | Apply to a slot |
| GET | /api/applications/mine | artist | See own applications |
| GET | /api/applications/slot/:slotId | gallery (owner) | See applications for a slot |
| PATCH | /api/applications/:id/status | gallery (owner) | Approve or reject |

## Setup and installation

**You need:** Node.js (LTS), Git, and a free MongoDB Atlas account.

1. Clone the repository:

```bash
git clone https://github.com/frosty-ops/art-gallery-mern.git
cd art-gallery-mern
```

2. Install the backend packages:

```bash
cd server
npm install
```

3. In the `server` folder, create a file named `.env` with this content (use your own values):

```text
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=any_long_random_text
```

In MongoDB Atlas, create a free cluster, add a database user, allow your IP address under Network Access, and copy the connection string. Add a database name before the `?`, for example `.../artgallery?appName=Cluster0`.

4. Install the frontend packages:

```bash
cd ../client
npm install
```

## How to run

Use two terminals.

**Terminal 1: backend**

```bash
cd server
npm run dev
```

You should see `Server running on port 5000` and `MongoDB connected`.

**Terminal 2: frontend**

```bash
cd client
npm run dev
```

Open the link it prints (usually http://localhost:5173).

**Try it:** register one account as a **gallery** and one as an **artist** (use two browsers, or log out in between). As the gallery, create a slot. As the artist, add an artwork, then apply to the slot. Log back in as the gallery, open the Applications tab, and approve it.

## Screenshots

### Login page
![Login page](images/1.jpeg)

### Register page (choose artist or gallery)
![Register page](images/2.jpeg)

### Artist: my artworks
![Artist artworks](images/3.jpeg)

### Artist: adding an artwork
![Adding an artwork](images/4.jpeg)

### Artist: validation error (negative price)
![Negative price error](images/5.jpeg)

### Artist: browse exhibition slots
![Browse slots](images/6.jpeg)

### Artist: applying to a slot
![Apply to a slot](images/7.jpeg)

### Artist: my applications (pending, approved, rejected)
![My applications](images/8.jpeg)
![My applications](images/9.jpeg)

### Gallery: creating an exhibition slot
![Create slot](images/10.jpeg)

### Gallery: error when the end date is before the start date
![End date error](images/11.jpeg)

### Gallery: error when the start date is in the past
![Past date error](images/12.jpeg)

### Gallery: error when dates overlap another slot
![Overlap error](images/13.jpeg)

### Artist: Browsing exhibiting slots
![applications](images/14.jpeg)

### Artist: Deleting Art work
![Deleting](images/15.jpeg)

### Artist: Saving Art work
![saving](images/16.jpeg)

### Gallery: error when a slot is full
![Capacity error](images/17.jpeg)


## Testing

I tested the backend APIs with PowerShell requests (`Invoke-RestMethod`) and the full app in the browser, then checked the saved data in MongoDB Atlas. I did not write automated tests (see Known limitations).

| Area | What I tested | Expected | Result |
|---|---|---|---|
| Auth | Register an artist | Account created with a token | Passed |
| Auth | Register the same email again | 409 "Email is already registered" | Passed |
| Auth | Log in with a wrong password | 401 "Invalid email or password" | Passed |
| Auth | Look at the saved password in Atlas | Hashed text, not the real password | Passed |
| Artworks | Add, list and edit an artwork | Saved, listed, price updated | Passed |
| Artworks | Request without a token | 401 "Not logged in: token missing" | Passed |
| Artworks | Negative price | 400 "Price cannot be negative" | Passed |
| Artworks | Gallery user on an artist-only route | 403 "You are not allowed to do this" | Passed |
| Slots | Create a valid slot | Slot created | Passed |
| Slots | Overlapping dates | 409, dates overlap with an existing slot | Passed |
| Slots | End date before start date | 400 error message | Passed |
| Slots | Start date in the past | 400 "Start date cannot be in the past" | Passed |
| Slots | Artist tries to create a slot | 403 | Passed |
| Applications | Artist applies to a slot | Application created as pending | Passed |
| Applications | Apply to the same slot twice | 409 "You have already applied to this slot" | Passed |
| Applications | Use another artist's artwork | 400 "You can only submit your own artworks" | Passed |
| Applications | Artist tries to approve | 403 | Passed |
| Applications | Gallery approves, then tries to decide again | Approved, then 409 "already approved" | Passed |
| Applications | Approve more artworks than the slot allows | 409 "Not enough space" | Passed |
| Browser | Register, log in, wrong password message, role redirects | Works as expected | Passed |
| Browser | Artist: add, edit and delete artworks, apply, see statuses | Works as expected | Passed |
| Browser | Gallery: create slots, see error messages, approve and reject | Works as expected | Passed |

## Bugs found and debugging notes

- **Install failed with "no space left on device".** The disk was full, so `npm install` left the frontend packages corrupted and Vite would not start ("not a valid Win32 application"). I freed disk space, deleted `node_modules` and `package-lock.json` in the client folder, and reinstalled.
- **Folder in the wrong place.** The `config` folder was created next to `server` instead of inside it. I moved it into `server`.
- **Missing styles.** The new tabs and badges looked unstyled because the CSS had not been added to `index.css`. I added it.
- **Packages installed in the wrong folder.** A test library was installed in the main project folder instead of `server`, which created an extra `package.json` and `node_modules`. I deleted them.
- **Numeric password gives a raw error.** Found through the Code0 review (see below). I confirmed it and listed it as a known limitation.

## Known limitations

- Artwork pictures are added by image link. There is no file upload.
- Two simultaneous approvals (or two simultaneous slot creations) could get past the capacity or overlap checks, because the check and the save are not one atomic step.
- Deleting an artwork does not remove it from existing applications, so it can still count towards a slot's capacity.
- Malformed input types (for example sending a number instead of text for the password) can return a generic server error message instead of a clear validation message.
- No rate limiting on login and register.
- The login token lasts 7 days and is stored in the browser's `localStorage`.
- Password rules are only "at least 6 characters".
- An application can be approved or rejected only once; decisions cannot be reversed.
- Slots use whole dates, with no times of day.
- No automated test suite; testing was done manually.
- No public gallery page, notifications or payments.

## AI development experience

I used the **Code0 (CodeZero) VS Code extension** with its free OpenRouter model. I connected my repository so it could read the code, then used it as a code reviewer and explainer. It reads the project and answers questions, but I made all code changes myself. The free model was often useful but sometimes wrong, so I checked every claim against my own code and tests before accepting anything.

### Tasks where I used Code0

**1. Understanding the backend entry files**
- *What I asked:* To explain `server.js` and `config/db.js` step by step.
- *How it helped:* It gave a clear line-by-line walkthrough of both files and how they work together.
- *What I verified myself:* I compared each point with my code. One claim was wrong: it said the database connects before the server starts listening. My terminal prints "Server running" first, because `connectDB()` is not awaited.
- *Outcome:* I understood how the two files fit together and found one inaccuracy.

**2. Reviewing the authentication controller**
- *What I asked:* To review `authController.js` for bugs and security problems.
- *How it helped:* It pointed out weak input validation and security gaps such as no rate limiting.
- *What I verified myself:* Its claim that duplicate emails give a 500 error was wrong: my API returns 409 "Email is already registered", which I had tested. Its claim about a numeric password was right: I sent `"password": 123456` as a number and got `{"message":"Illegal arguments: number, string"}`.
- *Outcome:* I decided not to change the code, because normal users always send text. I listed malformed input types and missing rate limiting as known limitations.

**3. Reviewing the exhibition overlap check**
- *What I asked:* Whether the overlap logic in `slotController.js` is correct and what edge cases I missed.
- *How it helped:* It confirmed that the overlap test (new start before old end, and new end after old start) is correct, and listed edge cases such as simultaneous requests.
- *What I verified myself:* I had already tested that overlapping dates are rejected. I judged its suggested unique index to be unhelpful, because an index only blocks identical values, not partly overlapping ranges. Its "editing a slot" case does not apply, because my app has no edit-slot endpoint.
- *Outcome:* No code change. The simultaneous-request risk is listed as a known limitation.

**4. Reviewing the capacity and ownership checks**
- *What I asked:* What could go wrong in the capacity and ownership checks in `applicationController.js`.
- *How it helped:* It correctly identified that approving is a read-then-write, so two simultaneous approvals could overbook a slot, and that deleted artworks still count in applications.
- *What I verified myself:* Several of its points were wrong. For example, using another artist's artwork is rejected (I tested it), and artists applying to a gallery's slot is the design, not a bug. I did not test the simultaneous-approval case or the deleted-artwork case.
- *Outcome:* I listed both as known limitations instead of changing working code.

### My development approach

I also used a general AI chat assistant for guidance, explanations and first drafts of some code. I set up, ran and tested every part myself, and I checked the final behaviour in the browser, the API and the database.

## Author

Kirti Gadhave