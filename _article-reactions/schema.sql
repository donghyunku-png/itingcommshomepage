CREATE TABLE IF NOT EXISTS article_likes (
  article TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  PRIMARY KEY(article, token_hash)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS article_like_total (
  article TEXT PRIMARY KEY NOT NULL,
  count INTEGER NOT NULL CHECK(count >= 0)
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS article_like_add AFTER INSERT ON article_likes
BEGIN
  INSERT INTO article_like_total(article,count) VALUES(NEW.article,1)
  ON CONFLICT(article) DO UPDATE SET count=count+1;
END;
CREATE TRIGGER IF NOT EXISTS article_like_remove AFTER DELETE ON article_likes
BEGIN
  UPDATE article_like_total SET count=count-1 WHERE article=OLD.article;
END;
