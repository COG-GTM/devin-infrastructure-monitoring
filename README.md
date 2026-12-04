# Devin Infrastructure Monitoring

## Set up from scratch

1. Install [Bun](https://bun.sh/docs/installation) if it is not already installed.

2. Clone the repo with its `devin-platform-typescript` submodule. The server and pages import the SDK from that submodule's source, so `bun run dev` fails with `Cannot find module '../devin-platform-typescript/src'` without it:

   ```bash
   git clone --recurse-submodules https://github.com/COG-GTM/devin-infrastructure-monitoring.git
   cd devin-infrastructure-monitoring
   ```

   If you already cloned without it, run this in the repo instead:

   ```bash
   git submodule update --init
   ```

3. Install dependencies:

   ```bash
   bun install
   ```

4. Create a `.env` file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

5. In your Devin enterprise settings, create or request a Devin Platform API service user key with the role:

   ```text
   MB Service User - Observability
   ```

6. Paste that key into `.env`:

   ```bash
   DEVIN_PLATFORM_API_KEY=your_service_user_key_here
   ```

7. Start the local app:

   ```bash
   bun run dev
   ```

8. Open the URL printed by Bun in your browser.

## Other commands

Build the app:

```bash
bun run build
```

Run in production mode:

```bash
bun run start
```
