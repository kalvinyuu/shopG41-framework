DROP INDEX IF EXISTS "themes_name_unique";--> statement-breakpoint
ALTER TABLE `banners` ALTER COLUMN "start_date" TO "start_date" integer;--> statement-breakpoint
CREATE UNIQUE INDEX `themes_name_unique` ON `themes` (`name`);--> statement-breakpoint
ALTER TABLE `banners` ALTER COLUMN "end_date" TO "end_date" integer;