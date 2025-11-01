CREATE TABLE `tenants` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text(255) NOT NULL,
	`hostname` text(255) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tenants_name_unique` ON `tenants` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `tenants_hostname_unique` ON `tenants` (`hostname`);--> statement-breakpoint
ALTER TABLE `addresses` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `banners` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `colour` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `images` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `kids_size` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `mens_size` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `orders` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `product_catalouge` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `ribbon` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `specific_item` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `themes` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `users` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);--> statement-breakpoint
ALTER TABLE `womans_size` ADD `tenant_id` integer NOT NULL REFERENCES tenants(id);