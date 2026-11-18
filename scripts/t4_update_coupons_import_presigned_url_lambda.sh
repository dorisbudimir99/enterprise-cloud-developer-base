#!/bin/bash

set -e

PROJECT_DIR=$(pwd)
BUILD_DIR="./build/coupons_import_presigned_url"

rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"
cp ./lambda/coupons_import_presigned_url/index.js \
  ./lambda/coupons_import_presigned_url/package.json \
  ./lambda/coupons_import_presigned_url/package-lock.json \
  "${BUILD_DIR}/"

cd "${BUILD_DIR}"
npm install --omit=dev
rm -f "${PROJECT_DIR}/coupons_import_presigned_url.zip"
zip -rq "${PROJECT_DIR}/coupons_import_presigned_url.zip" .
cd "${PROJECT_DIR}"

awslocal lambda update-function-code \
  --function-name "coupons_import_presigned_url" \
  --zip-file fileb://coupons_import_presigned_url.zip
awslocal lambda wait function-updated-v2 --function-name "coupons_import_presigned_url"

awslocal lambda update-function-configuration \
  --function-name "coupons_import_presigned_url" \
  --role "arn:aws:iam::000000000000:role/coupons_production_role" \
  --timeout 10 \
  --environment "Variables={BUCKET_NAME=coupons,S3_ENDPOINT=http://localhost.localstack.cloud:4566}"
awslocal lambda wait function-updated-v2 --function-name "coupons_import_presigned_url"

echo "coupons_import_presigned_url updated successfully"
