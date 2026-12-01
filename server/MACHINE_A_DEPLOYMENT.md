# Machine A deployment kit (Ubuntu 24.04)

This folder is a preparation kit for the dedicated 24/7 server (Machine A).
It is designed to be copied to Machine A and run there when you have physical or
remote access to it.

## Safety boundary

- Nothing in the existing `data/` directory was edited, added, renamed, or deleted.
- All server/database-related files are isolated under `server/`.
- No real passwords, API keys, JWT secrets, domain names, or Cloudflare tokens are included.
- No command in this kit has been run on Machine A. Machine A is not connected to this workspace.
- The install script asks for explicit confirmation and refuses to overwrite an existing
  `~/supabase-project` directory.
- Do not expose Supabase to the public Internet until the environment, firewall, HTTPS,
  authentication, RLS, and backups have been reviewed.

## Machine A hardware observed from the user's screenshot

- Ubuntu 24.04.4 LTS, 64-bit
- Intel Core i7-14700F
- 16 GiB RAM
- NVIDIA GeForce RTX 5060
- 1.5 TB disk capacity (disk type and free space not yet confirmed)

This is more than adequate CPU/GPU for the JLPT website. Supabase itself does not need
the RTX GPU. 16 GiB RAM is a reasonable starting point; monitor memory after deployment.
Confirm whether the 1.5 TB is SSD/NVMe and check free space before installing.

## Folder contents

- `migrations/202612010001_initial_platform_schema.sql`
  Application schema: profiles, user_progress, reports, report_replies, notifications,
  role helpers, triggers, and RLS policies. It does not import or change question JSON.
- `scripts/00-machine-preflight.sh`
  Read-only hardware/OS/network/Docker inventory.
- `scripts/01-install-supabase.sh`
  Downloads and displays the official Supabase Linux installer for review, then asks for
  a second explicit confirmation before running it.
- `scripts/02-check-supabase.sh`
  Displays container status.
- `scripts/03-backup-database.sh`
  Creates a PostgreSQL custom-format dump after the stack is running.
- `scripts/04-verify-backup.sh`
  Verifies a backup checksum.

## Recommended sequence on Machine A

### 0. Before installing

1. Connect Machine A to the router using Ethernet if possible.
2. Ensure Ubuntu can receive security updates.
3. Confirm free disk space with `df -h`.
4. Confirm the disk is SSD/NVMe if possible (`lsblk -o NAME,ROTA,SIZE,MODEL`).
5. In BIOS/UEFI, enable "Restore AC Power Loss" / "AC Back" if you want it to power on
   automatically after a power outage. The exact menu label depends on the ASUS BIOS.
6. Keep a monitor/keyboard available for initial setup and recovery.

### 1. Transfer this project

Copy the project folder to Machine A using a USB drive, local network share, or a trusted
private transfer method. Do not send secret files through public repositories or chat.

Open a terminal in the project folder and run:

```bash
chmod +x server/scripts/*.sh
./server/scripts/00-machine-preflight.sh
```

This first script is read-only. Review its output before proceeding.

### 2. Prepare Supabase

Run as your normal Ubuntu user, not root:

```bash
./server/scripts/01-install-supabase.sh
```

The script fetches Supabase's official Linux setup script, prints its first 100 lines,
and requires the phrase `RUN-OFFICIAL-INSTALLER` before executing it. Review the complete
official script/source and documentation before confirming.

The official setup process creates `~/supabase-project`, installs prerequisites and
Docker when needed, generates secrets, and asks for public URL/domain settings. It may
pull a substantial set of container images.

Official documentation:
https://supabase.com/docs/guides/self-hosting/docker

### 3. Configure before first public launch

- Use a real domain you control for public URLs; do not guess a domain.
- Use strong unique generated secrets. Never use `.env.example` placeholder values.
- Keep the generated `.env` private and out of Git.
- Set a strong Studio username/password.
- Do not expose the database port or Docker socket to the Internet.
- Do not publish Supabase Studio publicly without an identity-aware access layer/VPN.
- Prefer Cloudflare Tunnel or a carefully configured reverse proxy with HTTPS.
- Restrict admin access with Cloudflare Access or Tailscale; use a separate application
  Admin role as a second layer.
- Do not put `SUPABASE_SECRET_KEY`, database passwords, JWT signing secrets, or service
  role credentials in browser JavaScript.

Do not start public access until these settings are reviewed.

### 4. Start and check the stack

Follow the official guide's start command from `~/supabase-project`. After it is started:

```bash
cd ~/supabase-project
docker compose ps
```

All required containers should report healthy. If not, inspect the relevant logs and fix
the issue before continuing.

### 5. Apply the application migration

Only after the Supabase stack is healthy:

1. Back up the fresh database first.
2. Connect using a trusted local database-owner session.
3. Review `server/migrations/202612010001_initial_platform_schema.sql`.
4. Apply it once.
5. Create the first user through Supabase Auth.
6. Promote that user's UUID to `owner` using the database-owner connection:

```sql
update public.profiles
set role = 'owner'
where id = '<AUTH_USER_UUID>';
```

Replace the placeholder with the real UUID. Never expose database-owner credentials to
the browser. Do not allow public signup to set `role`.

### 6. Backups

After the stack is running:

```bash
./server/scripts/03-backup-database.sh
```

This creates a database dump under `~/jlpt-server-backups/`. It is not a complete disaster
recovery plan by itself. Copy backups to a separate physical device or encrypted off-site
storage. Test restore procedures in a separate test environment.

This script backs up PostgreSQL only. It does not back up Supabase Storage files,
configuration, `.env`, or the website source. Back those up separately and securely.

### 7. Headless operation

After initial setup and successful remote-access testing:

- Enable Docker at boot (`sudo systemctl enable docker`).
- Use Docker's restart policies from the official Supabase compose stack.
- Configure BIOS restore-after-AC-loss.
- Use Ethernet and preferably a UPS.
- Test rebooting Machine A and confirm services recover.
- Only then remove the monitor/keyboard.

Do not disable the desktop environment or change boot targets yet. Ubuntu Desktop can run
headless; removing GUI components is optional and not needed for this project.

## Network and remote administration design

Recommended public endpoints once a domain exists:

- `study.<your-domain>`: public learning website
- `api.<your-domain>`: Supabase API
- `admin.<your-domain>`: custom Admin Dashboard, protected by authentication and
  Cloudflare Access/Tailscale

Do not create a public hostname for PostgreSQL, SSH, Docker, or Supabase Studio.
Use a private VPN/SSH path for server maintenance. Cloudflare Tunnel creates an outbound
connection from Machine A, so it can work behind CGNAT, but public DNS/domain ownership
and tunnel configuration are still required.

## Things that must wait for Machine A / user-provided details

- Installing Docker and Supabase on the actual PC
- Generating production secrets
- Applying the migration to the real database
- Configuring domain, DNS, and Cloudflare Tunnel
- Configuring firewall rules safely (need to confirm SSH/VPN access first)
- Setting up scheduled backup and off-machine backup destination
- Testing boot recovery and 24/7 operation

## Important warnings

- Never run `reset.sh` on a live server unless you intentionally want to delete Supabase
  database volumes and storage.
- Never expose ports 5432, Docker API, or Studio directly to the public Internet.
- Do not commit `.env`, passwords, private keys, or backup files to Git.
- Do not rely on one copy of backups stored on the same server.
