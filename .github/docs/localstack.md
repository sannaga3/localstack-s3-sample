## 事前準備 Prismaマイグレーション（通常DB・テストDB両方）

Prisma 7以降のDB作成・マイグレーション手順は「.github/instructions/db.instructions.md」を参照してください。
（通常用・テスト用DBの作成SQLやマイグレーションコマンド例も記載しています）

# LocalStack 設定手順

このドキュメントでは、LocalStackのS3や各種サービスの設定手順をまとめます。

### 事前準備（必要があれば）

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

## 0. awscli・awslocalのインストールとバージョン確認

LocalStack操作にはawscliとawslocalが必要です。未導入の場合は以下の手順でインストールしてください。

### awscliインストール

```sh
pip install awscli
```

バージョン確認：

```sh
aws --version
```

### awslocalインストール

```sh
pip install awscli-local
```

バージョン確認：

```sh
awslocal --version
```

### パスが通っていない場合

awsやawslocalがコマンドとして認識されない場合、~/.local/binなどにインストールされている可能性があります。
以下のコマンドでパスを追加してください（macOS/Linuxの場合）：

```sh
export PATH="$HOME/.local/bin:$PATH"
```

このexport文を~/.zshrcや~/.bashrcに追記すると永続化できます。
※export文は必ず「export VAR=値」の形式で記述してください。値を省略するとエラーになります。
~/.zshrcを編集後は新しいターミナルを開くか、`source ~/.zshrc`で反映できます。

## 1. S3バケット作成

LocalStack起動後、以下のコマンドでS3バケットを作成します。

```sh
awslocal s3 mb s3://your-bucket-name
```

## 1.5 Prismaマイグレーション（テストDB用）

環境変数を直接指定してマイグレーションを実行します。

例：

```sh
DATABASE_URL="mysql://imguser:imgpass@mysql:3306/imgapp_test" npx prisma migrate dev --name init
```

（.env.testの内容を環境変数として指定）

### S3バケットのCORS設定

ReactアプリからS3へアクセスする場合、CORS設定が必要です。

例：CORS設定ファイル（cors.json）

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

設定コマンド：

```sh
awslocal s3api put-bucket-cors --bucket your-bucket-name --cors-configuration file://cors.json
```

## 2. 初期データ投入

必要に応じて、S3バケットに初期ファイルをアップロードします。

```sh
awslocal s3 cp ./sample.jpg s3://your-bucket-name/sample.jpg
```

## 3. エンドポイント設定例

AWS SDKやCLIでLocalStackのS3を利用する場合、エンドポイントURLを `http://localhost:4566` に指定してください。

例：

```sh
aws --endpoint-url=http://localhost:4566 s3 ls
```
