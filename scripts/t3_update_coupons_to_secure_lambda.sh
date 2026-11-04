#!/bin/bash

set -e

PROJECT_DIR=$(pwd)
BUILD_DIR="./build/coupons_to_secure"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"
cp ./lambda/coupons_to_secure/index.js \
  ./lambda/coupons_to_secure/package.json \
  ./lambda/coupons_to_secure/package-lock.json \
  "${BUILD_DIR}/"

cd "${BUILD_DIR}"
npm install --omit=dev
rm -f "${PROJECT_DIR}/coupons_to_secure.zip"
zip -rq "${PROJECT_DIR}/coupons_to_secure.zip" .
cd "${PROJECT_DIR}"

awslocal lambda update-function-code \
  --function-name "coupons_to_secure" \
  --zip-file fileb://coupons_to_secure.zip
awslocal lambda wait function-updated-v2 --function-name "coupons_to_secure"

awslocal lambda update-function-configuration \
  --function-name "coupons_to_secure" \
  --role "arn:aws:iam::000000000000:role/coupons_production_role" \
  --timeout 10 \
  --environment "Variables={JWT_SECRET=0HXc4w5NEzA61HkV}"
awslocal lambda wait function-updated-v2 --function-name "coupons_to_secure"

echo "coupons_to_secure updated successfully"
