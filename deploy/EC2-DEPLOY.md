# AWS EC2 (Amazon Linux 2023) + Self-Hosted GitHub Actions Runner Setup

## Architecture
- **CI** (`.github/workflows/ci.yml`): Runs on GitHub-hosted `ubuntu-latest` for every push to `main` and every pull request (lints, builds React with `VITE_API_URL=/api`, seeds MongoDB 7, and smoke-tests Express `/`, `/health`, `/match`, `/news`).
- **CD** (`.github/workflows/deploy-ec2.yml`): Automatically runs on your EC2 self-hosted runner (`[self-hosted, linux]`) whenever `CI` succeeds on `main` (or when triggered manually via `workflow_dispatch`).
- **On EC2**:
  - `mongod` (MongoDB 8.0) listens on `127.0.0.1:27017`
  - `karpfc-api` (systemd service running Express) listens on `127.0.0.1:8000`
  - `nginx` listens on port `80`, serves the React SPA from `/var/www/karpfc/frontend`, and proxies `/api/*` to `http://127.0.0.1:8000/*`.

## 1. Launch EC2 Instance
- **AMI**: Amazon Linux 2023 (64-bit x86 or arm64)
- **Instance type**: `t3.micro` or `t3.small` (avoid `t2.micro`, whose older CPU lacks AVX required by MongoDB 8.0)
- **Storage**: 16 GB+ gp3 root volume
- **Security Group inbound rules**:
  - Port `80` (HTTP) from `0.0.0.0/0` (plus `443` if you later add HTTPS)
  - Port `22` (SSH) from your IP only (for initial one-time setup)

## 2. One-Time Server Setup on EC2
SSH into your EC2 instance as `ec2-user` and run:

```bash
git clone https://github.com/basnetrohan695-bit/KARP_FC.git ~/KARP_FC
cd ~/KARP_FC
sudo bash deploy/ec2-setup.sh
```

Note the printed `ADMIN_EMAIL` and `ADMIN_PASSWORD` saved in `/var/www/karpfc/backend/.env`.

## 3. Register the GitHub Actions Self-Hosted Runner on EC2
In your GitHub repository: **Settings → Actions → Runners → New self-hosted runner → Linux** (x64 or ARM64 matching your EC2 architecture).

Run the download & `./config.sh` commands shown by GitHub as `ec2-user` (keep default labels including `self-hosted` and `linux`), then install it as a systemd service so it stays online across reboots:

```bash
sudo ./svc.sh install
sudo ./svc.sh start
sudo ./svc.sh status
```

## 4. Deploy
Push to `main` (or open **Actions → Deploy to AWS EC2 → Run workflow**).
Once finished, open `http://<YOUR_EC2_PUBLIC_IP>/` in your browser!
