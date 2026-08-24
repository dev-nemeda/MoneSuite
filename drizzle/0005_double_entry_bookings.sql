ALTER TABLE `fiscal_years` ADD `tenant_id` text NOT NULL DEFAULT 'nemeda';
--> statement-breakpoint
CREATE UNIQUE INDEX `fiscal_years_tenant_name_uq` ON `fiscal_years` (`tenant_id`,`name`);
--> statement-breakpoint
ALTER TABLE `accounts` ADD `tenant_id` text NOT NULL DEFAULT 'nemeda';
--> statement-breakpoint
DROP INDEX `accounts_number_uq`;
--> statement-breakpoint
CREATE UNIQUE INDEX `accounts_tenant_number_uq` ON `accounts` (`tenant_id`,`number`);
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `tenant_id` text NOT NULL DEFAULT 'nemeda';
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `description` text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `status` text NOT NULL DEFAULT 'draft';
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `created_by` text NOT NULL DEFAULT 'system';
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `created_at` text NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE `journal_entries` ADD `posted_at` text;
--> statement-breakpoint
CREATE INDEX `journal_entries_tenant_booked_on_idx` ON `journal_entries` (`tenant_id`,`booked_on`);
