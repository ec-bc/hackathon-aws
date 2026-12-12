set -e
REPO="https://github.com/ec-bc/hackathon-aws.git/página-web"

apt-get update -y
apt-get install -y nginx git

git clone --depth 1 "$REPO" /opt/página-web
cp -r /opt/página-web/* /var/www/html/

systemctl enable --now nginx