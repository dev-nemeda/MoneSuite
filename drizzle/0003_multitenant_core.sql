CREATE TABLE `tenants` (`id` text PRIMARY KEY NOT NULL, `name` text NOT NULL, `setup_completed_at` text, `created_at` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `tenant_memberships` (`id` text PRIMARY KEY NOT NULL, `tenant_id` text NOT NULL, `user_id` text NOT NULL, `role` text NOT NULL, `enabled` integer DEFAULT true NOT NULL, `created_at` text NOT NULL);
--> statement-breakpoint
CREATE UNIQUE INDEX `tenant_memberships_tenant_user_uq` ON `tenant_memberships` (`tenant_id`,`user_id`);
--> statement-breakpoint
INSERT INTO `tenants` (`id`,`name`,`created_at`) VALUES ('nemeda','Nemeda',CURRENT_TIMESTAMP);
--> statement-breakpoint
ALTER TABLE `accounting_settings` ADD `tenant_id` text DEFAULT 'nemeda' NOT NULL;
--> statement-breakpoint
ALTER TABLE `imported_documents` ADD `tenant_id` text DEFAULT 'nemeda' NOT NULL;
