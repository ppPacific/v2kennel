#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/34bcef07dc8a5faf6bf02c65c98117cc1fc967019f591c837397aaf504f8dd5b/contract';
import endContract from '../../snapshots/34bcef07dc8a5faf6bf02c65c98117cc1fc967019f591c837397aaf504f8dd5b/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'dogs',
        columns: [
          col('age', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('breed', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('feature_tag', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('images', 'json', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/json@1' },
          }),
          col('is_published', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('kennel_location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sex', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('size', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('AVAILABLE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'dogs_feature_tag_elem_not_null_5888a071',
            sql`array_position("feature_tag", NULL) IS NULL`,
          ),
          checkExpression('dogs_sex_check_0c53a478', sql`"sex" IN ('MALE', 'FEMALE')`),
          checkExpression(
            'dogs_size_check_793e4692',
            sql`"size" IN ('SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE')`,
          ),
          checkExpression(
            'dogs_status_check_fc428065',
            sql`"status" IN ('AVAILABLE', 'RESERVED', 'ADOPTED', 'MEDICAL_HOLD')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'events',
        columns: [
          col('agenda', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('audience', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date_label', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_published', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('mode', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('organizer', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('overview', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tags', 'text[]', {
            notNull: true,
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('time_label', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('venue', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'events_agenda_elem_not_null_3dd9db3e',
            sql`array_position("agenda", NULL) IS NULL`,
          ),
          checkExpression(
            'events_status_check_a78ed678',
            sql`"status" IN ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED')`,
          ),
          checkExpression(
            'events_tags_elem_not_null_aecbe9e2',
            sql`array_position("tags", NULL) IS NULL`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'dogs',
        constraint: 'dogs_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'events',
        constraint: 'events_slug_key',
        columns: ['slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'dogs',
        index: 'dogs_breed_idx_32821255',
        columns: ['breed'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'dogs',
        index: 'dogs_feature_tag_idx_6a3b55db',
        columns: ['feature_tag'],
        extras: { type: 'gin' },
      }),
      this.createIndex({
        schema: 'public',
        table: 'dogs',
        index: 'dogs_is_published_status_idx_bd29018f',
        columns: ['is_published', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'events',
        index: 'events_is_published_status_idx_bd29018f',
        columns: ['is_published', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'events',
        index: 'events_tags_idx_3c09e281',
        columns: ['tags'],
        extras: { type: 'gin' },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
