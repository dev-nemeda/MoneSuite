ALTER TABLE `imported_documents` ADD `amount_minor` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `imported_documents` ADD `is_current` integer DEFAULT true NOT NULL;
--> statement-breakpoint
CREATE INDEX `imported_documents_current_source_idx` ON `imported_documents` (`external_id`,`source_type`,`is_current`);
