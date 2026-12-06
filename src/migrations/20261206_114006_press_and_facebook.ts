import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_news_category" ADD VALUE 'press-release';
  ALTER TYPE "public"."enum_news_category" ADD VALUE 'press';
  ALTER TYPE "public"."enum__news_v_version_category" ADD VALUE 'press-release';
  ALTER TYPE "public"."enum__news_v_version_category" ADD VALUE 'press';
  CREATE TABLE "pages_blocks_facebook_feed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_facebook_feed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "news" ADD COLUMN "source" varchar;
  ALTER TABLE "news" ADD COLUMN "external_url" varchar;
  ALTER TABLE "_news_v" ADD COLUMN "version_source" varchar;
  ALTER TABLE "_news_v" ADD COLUMN "version_external_url" varchar;
  ALTER TABLE "pages_blocks_facebook_feed" ADD CONSTRAINT "pages_blocks_facebook_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_facebook_feed" ADD CONSTRAINT "_pages_v_blocks_facebook_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_facebook_feed_order_idx" ON "pages_blocks_facebook_feed" USING btree ("_order");
  CREATE INDEX "pages_blocks_facebook_feed_parent_id_idx" ON "pages_blocks_facebook_feed" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_facebook_feed_path_idx" ON "pages_blocks_facebook_feed" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_facebook_feed_order_idx" ON "_pages_v_blocks_facebook_feed" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_facebook_feed_parent_id_idx" ON "_pages_v_blocks_facebook_feed" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_facebook_feed_path_idx" ON "_pages_v_blocks_facebook_feed" USING btree ("_path");
  SELECT public.bhs_lock_down_tables();`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_facebook_feed" CASCADE;
  DROP TABLE "_pages_v_blocks_facebook_feed" CASCADE;
  ALTER TABLE "news" ALTER COLUMN "category" SET DATA TYPE text;
  ALTER TABLE "news" ALTER COLUMN "category" SET DEFAULT 'news'::text;
  DROP TYPE "public"."enum_news_category";
  CREATE TYPE "public"."enum_news_category" AS ENUM('news', 'appeal', 'community');
  ALTER TABLE "news" ALTER COLUMN "category" SET DEFAULT 'news'::"public"."enum_news_category";
  ALTER TABLE "news" ALTER COLUMN "category" SET DATA TYPE "public"."enum_news_category" USING "category"::"public"."enum_news_category";
  ALTER TABLE "_news_v" ALTER COLUMN "version_category" SET DATA TYPE text;
  ALTER TABLE "_news_v" ALTER COLUMN "version_category" SET DEFAULT 'news'::text;
  DROP TYPE "public"."enum__news_v_version_category";
  CREATE TYPE "public"."enum__news_v_version_category" AS ENUM('news', 'appeal', 'community');
  ALTER TABLE "_news_v" ALTER COLUMN "version_category" SET DEFAULT 'news'::"public"."enum__news_v_version_category";
  ALTER TABLE "_news_v" ALTER COLUMN "version_category" SET DATA TYPE "public"."enum__news_v_version_category" USING "version_category"::"public"."enum__news_v_version_category";
  ALTER TABLE "news" DROP COLUMN "source";
  ALTER TABLE "news" DROP COLUMN "external_url";
  ALTER TABLE "_news_v" DROP COLUMN "version_source";
  ALTER TABLE "_news_v" DROP COLUMN "version_external_url";`)
}
