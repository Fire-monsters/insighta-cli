const Table = require('cli-table3');
const chalk = require('chalk');

function renderProfiles(data, { page, limit, total }) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No profiles found.'));
    return;
  }

  const table = new Table({
    head: [
      chalk.bold('Name'),
      chalk.bold('Gender'),
      chalk.bold('Age'),
      chalk.bold('Age Group'),
      chalk.bold('Country'),
    ],
    colWidths: [25, 10, 6, 12, 20],
    style: { head: ['cyan'] },
  });

  data.forEach((p) => {
    table.push([
      p.name,
      p.gender,
      p.age,
      p.age_group,
      p.country_name,
    ]);
  });

  console.log(table.toString());
  console.log(
    chalk.gray(`Page ${page} · Showing ${data.length} of ${total} total results`)
  );
}

function renderProfile(p) {
  console.log('');
  console.log(chalk.bold.cyan('Profile Details'));
  console.log(chalk.gray('─'.repeat(40)));
  console.log(`${chalk.bold('ID:')}                 ${p.id}`);
  console.log(`${chalk.bold('Name:')}               ${p.name}`);
  console.log(`${chalk.bold('Gender:')}             ${p.gender} (${p.gender_probability})`);
  console.log(`${chalk.bold('Age:')}                ${p.age} (${p.age_group})`);
  console.log(`${chalk.bold('Country:')}            ${p.country_name} [${p.country_id}]`);
  console.log(`${chalk.bold('Country Prob:')}       ${p.country_probability}`);
  console.log(`${chalk.bold('Created:')}            ${new Date(p.created_at).toLocaleString()}`);
  console.log('');
}

module.exports = { renderProfiles, renderProfile };