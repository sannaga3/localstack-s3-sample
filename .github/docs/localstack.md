# LocalStack 設定手順

このドキュメントでは、LocalStackのS3や各種サービスの設定手順をまとめます。

## 事前準備 Prismaマイグレーション（通常DB・テストDB両方）

DB作成・マイグレーション手順は「.github/instructions/db.instructions.md」を参照してください。
localstackのコンテナも起動

```sh
docker compose up -d
```

### テスト用データベースのマイグレーション

テストを実行する前に、テスト用データベースにもマイグレーションを適用する必要があります

```sh
cd backend
npx dotenv -e .env.test -- npx prisma migrate deploy
```

### 事前準備（pythonの仮想環境作成、必要があれば）

```
python --version

# pyenvが入っていない場合
# brewでも良いが、brew upgrade で自動更新されないように、pyenvを使用
brew install pyenv
pyenv install 3.13.12
pyenv versions
pyenv local 3.13.12
python --version

# パスを通す
echo 'export PYENV_ROOT="$HOME/.pyenv"' >> ~/.zshrc
echo '[[ -d $PYENV_ROOT/bin ]] && export PATH="$PYENV_ROOT/bin:$PATH"' >> ~/.zshrc
echo 'eval "$(pyenv init -)"' >> ~/.zshrc

# 設定を反映
source ~/.zshrc

# 仮想環境作成・適用
python -m venv .venv
source .venv/bin/activate

* 仮想環境を作成することで pip install awscli-local が通る
* .venvは.gitignoreに設定すること
```

## 1. awscli・awslocalのインストール

LocalStack操作にはawscliとawslocalが必要です。未導入の場合は以下の手順でインストールしてください。

### awscliインストール

```sh
pip install awscli
aws --version
```

### awslocalインストール

```sh
pip install awscli-local
awslocal --version
```

### パスが通っていない場合

awsやawslocalがコマンドとして認識されない場合、~/.local/binなどにインストールされている可能性があります。
以下のコマンドでパスを追加してください（macOS/Linuxの場合）：

```sh
export PATH="$HOME/.local/bin:$PATH"
source ~/.zshrc
```

## 2. S3バケット作成

事前準備でLocalStack起動後、仮想環境を適用したターミナルででS3バケットを作成します。

```sh
awslocal s3 mb s3://imgapp-bucket
awslocal s3 ls

# 削除する場合
awslocal s3 rb s3://imgapp-bucket --force
```

### 3. S3バケットのCORS設定

ReactアプリからS3へアクセスする場合、S3のバケットポリシーにCORS設定が必要です。

```sh
awslocal s3api put-bucket-cors \
  --bucket imgapp-bucket \
  --cors-configuration '{
    "CORSRules": [
      {
        "AllowedHeaders": ["*"],
        "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
        "AllowedOrigins": ["http://localhost:5173"],
        "ExposeHeaders": ["ETag"],
        "MaxAgeSeconds": 3000
      }
    ]
  }'
```

cors設定確認

```sh
awslocal s3api get-bucket-cors --bucket imgapp-bucket
```

## 4. 初期データ投入

必要に応じて、S3バケットに初期ファイルをアップロードします。

```sh
awslocal s3 cp ./sample.jpg s3://imgapp-bucket/sample.jpg
```

画像をアップロード後の確認

```sh
awslocal s3 ls s3://imgapp-bucket --recursive
```

## 5. エンドポイント設定例

AWS SDKやCLIでLocalStackのS3を利用する場合、エンドポイントURLを `http://localhost:4566` に指定してください。

例：

```sh
awslocal --endpoint-url=http://localhost:4566 s3 ls
```
