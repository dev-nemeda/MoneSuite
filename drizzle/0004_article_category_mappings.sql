CREATE TABLE `article_category_mappings` (`id` text PRIMARY KEY NOT NULL, `tenant_id` text NOT NULL, `category` text NOT NULL, `revenue_account_number` text NOT NULL, `active` integer DEFAULT true NOT NULL, `created_at` text NOT NULL);
--> statement-breakpoint
CREATE UNIQUE INDEX `article_category_mappings_tenant_category_uq` ON `article_category_mappings` (`tenant_id`,`category`);
