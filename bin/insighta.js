#!/usr/bin/env node
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { program } = require('commander');
const chalk       = require('chalk');
const auth        = require('../src/auth');
const profiles    = require('../src/profiles');

program
  .name('insighta')
  .description('Insighta Labs+ CLI')
  .version('1.0.0');

// ── Auth commands ────────────────────────────────────────────────
program
  .command('login')
  .description('Login with GitHub')
  .action(auth.login);

program
  .command('logout')
  .description('Logout and clear credentials')
  .action(auth.logout);

program
  .command('whoami')
  .description('Show current logged in user')
  .action(auth.whoami);

// ── Profiles commands ────────────────────────────────────────────
const profilesCmd = program.command('profiles').description('Manage profiles');

profilesCmd
  .command('list')
  .description('List profiles with optional filters')
  .option('--gender <gender>',       'Filter by gender (male/female)')
  .option('--country <code>',        'Filter by country code e.g. NG')
  .option('--age-group <group>',     'Filter by age group')
  .option('--min-age <number>',      'Minimum age')
  .option('--max-age <number>',      'Maximum age')
  .option('--sort-by <field>',       'Sort by: age, created_at, gender_probability')
  .option('--order <order>',         'Sort order: asc or desc')
  .option('--page <number>',         'Page number', '1')
  .option('--limit <number>',        'Results per page', '10')
  .action(profiles.listProfiles);

profilesCmd
  .command('get <id>')
  .description('Get a single profile by ID')
  .action(profiles.getProfile);

profilesCmd
  .command('search <query>')
  .description('Search profiles using natural language')
  .option('--page <number>',  'Page number', '1')
  .option('--limit <number>', 'Results per page', '10')
  .action(profiles.searchProfiles);

profilesCmd
  .command('create')
  .description('Create a new profile (admin only)')
  .option('--name <name>', 'Full name of the person')
  .action(profiles.createProfile);

profilesCmd
  .command('export')
  .description('Export profiles to CSV')
  .option('--format <format>', 'Export format (csv)', 'csv')
  .option('--gender <gender>',  'Filter by gender')
  .option('--country <code>',   'Filter by country code')
  .action(profiles.exportProfiles);

program.parse(process.argv);