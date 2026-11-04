#!/bin/bash

set -e

PROJECT_DIR=$(pwd)
BUILD_DIR="./build/coupons_get_token"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"
cp ./lambda/coupons_get_token/index.js \
  ./lambda/coupons_get_token/package.json \
  ./lambda/coupons_get_token/package-lock.json \
  "${BUILD_DIR}/"

cd "${BUILD_DIR}"
npm install --omit=dev
rm -f "${PROJECT_DIR}/coupons_get_token.zip"
zip -rq "${PROJECT_DIR}/coupons_get_token.zip" .
cd "${PROJECT_DIR}"

awslocal lambda update-function-code \
  --function-name "coupons_get_token" \
  --zip-file fileb://coupons_get_token.zip
awslocal lambda wait function-updated-v2 --function-name "coupons_get_token"

awslocal lambda update-function-configuration \
  --function-name "coupons_get_token" \
  --role "arn:aws:iam::000000000000:role/coupons_production_role" \
  --timeout 10 \
  --environment "Variables={USERS_TABLE=users,DYNAMODB_ENDPOINT=http://localhost.localstack.cloud:4566,JWT_SECRET=0HXc4w5NEzA61HkV}"
awslocal lambda wait function-updated-v2 --function-name "coupons_get_token"

echo "coupons_get_token updated successfully"
