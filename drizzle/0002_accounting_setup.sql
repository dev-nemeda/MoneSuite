CREATE TABLE `accounting_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`vat_enabled` integer DEFAULT false NOT NULL,
	`updated_at` text NOT NULL
);
