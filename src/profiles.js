require('dotenv').config();
const ora   = require('ora');
const chalk = require('chalk');
const fs    = require('fs-extra');
const path  = require('path');
const { api } = require('./api');
const { renderProfiles, renderProfile } = require('./display');

async function listProfiles(options) {
  const spinner = ora('Fetching profiles...').start();
  try {
    const params = {};
    if (options.gender)    params.gender    = options.gender;
    if (options.country)   params.country_id = options.country;
    if (options.ageGroup)  params.age_group  = options.ageGroup;
    if (options.minAge)    params.min_age    = options.minAge;
    if (options.maxAge)    params.max_age    = options.maxAge;
    if (options.sortBy)    params.sort_by    = options.sortBy;
    if (options.order)     params.order      = options.order;
    if (options.page)      params.page       = options.page;
    if (options.limit)     params.limit      = options.limit;

    const res = await api.get('/api/profiles', { params });
    spinner.stop();
    renderProfiles(res.data.data, res.data);
  } catch (err) {
    spinner.fail(chalk.red(err.response?.data?.message || err.message));
  }
}

async function getProfile(id) {
  const spinner = ora('Fetching profile...').start();
  try {
    const res = await api.get(`/api/profiles/${id}`);
    spinner.stop();
    renderProfile(res.data.data);
  } catch (err) {
    spinner.fail(chalk.red(err.response?.data?.message || err.message));
  }
}

async function searchProfiles(query, options) {
  const spinner = ora(`Searching: "${query}"...`).start();
  try {
    const params = { q: query };
    if (options.page)  params.page  = options.page;
    if (options.limit) params.limit = options.limit;

    const res = await api.get('/api/profiles/search', { params });
    spinner.stop();
    renderProfiles(res.data.data, res.data);
  } catch (err) {
    spinner.fail(chalk.red(err.response?.data?.message || err.message));
  }
}

async function createProfile(options) {
  if (!options.name) {
    console.log(chalk.red('Error: --name is required'));
    return;
  }
  const spinner = ora(`Creating profile for "${options.name}"...`).start();
  try {
    const res = await api.post('/api/profiles', { name: options.name });
    spinner.succeed(chalk.green('Profile created!'));
    renderProfile(res.data.data);
  } catch (err) {
    spinner.fail(chalk.red(err.response?.data?.message || err.message));
  }
}

async function exportProfiles(options) {
  const spinner = ora('Exporting profiles...').start();
  try {
    const params = { format: 'csv' };
    if (options.gender)  params.gender     = options.gender;
    if (options.country) params.country_id = options.country;

    const res = await api.get('/api/profiles/export', {
      params,
      responseType: 'text',
    });

    const filename = `profiles_export_${Date.now()}.csv`;
    const dest     = path.join(process.cwd(), filename);
    fs.writeFileSync(dest, res.data);

    spinner.succeed(chalk.green(`Exported to: ${dest}`));
  } catch (err) {
    spinner.fail(chalk.red(err.response?.data?.message || err.message));
  }
}

module.exports = { listProfiles, getProfile, searchProfiles, createProfile, exportProfiles };