#!/usr/bin/env sh
###
 # @Date: 2025-05-17 17:07:47
 # @LastEditors: Lewis
 # @FilePath: /swap_competition_v2/test-2.sh
 # @Description: In User Settings Edit
### 
# 当发生错误时中止脚本
set -e


#del发布文件
rm -rf dist

yarn
# 构建
yarn run build

# cd 到构建输出的目录下
cd dist
cp index.html 404.html




git init;
git add -A;
git commit -m 'deploy';
git remote add origin git@github.com:avetest-2/avetest-2.github.io.git
git push -f origin main:main;

cd -