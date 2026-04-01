#!/usr/bin/env sh

# 当发生错误时中止脚本
set -e

source ./env.sh

PROJECT="ave-team"
DIR="jump_github"

yarn
# 构建
yarn run build

# cd 到构建输出的目录下
cd dist
cp index.html 404.html

cd ..

# 清除发布文件
ssh test << ENDSSH
cd /root/$DIR/;
rm -rf $PROJECT;
rm -rf $PROJECT-dist;
ENDSSH

scp -r dist test:/root/$DIR/$PROJECT-dist

ssh test << ENDSSH
cd /root/$DIR/;
rm -rf $PROJECT;
mv $PROJECT-dist $PROJECT;
cd $PROJECT;
git init;
echo 'metadoge.aveai.trade' > CNAME;
git add -A;
git commit -m 'deploy';
git push -f https://$GITHUB_ACCESS_TOKEN2@github.com/metadogeave/metadogeave.github.io.git master:main;


ENDSSH

# 清除发布文件
ssh test << ENDSSH
cd /root/$DIR/;
rm -rf $PROJECT;
rm -rf $PROJECT-dist;
ENDSSH

cd -

