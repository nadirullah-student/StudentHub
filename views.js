// Presentation helpers for optional profile records and the printable resume.
function recordMetadata(record, fields) {
  return fields.filter(([, key]) => record[key]).map(([label, key]) =>
    '<p class="record-meta"><span>' + esc(label) + '</span> ' + esc(record[key]) + '</p>'
  ).join('');
}

function recordCollection(records, fields) {
  return '<div class="list-grid">' + records.map(record =>
    panel(esc(record.name || 'Untitled record'),
      (record.description ? '<p>' + esc(record.description) + '</p>' : '') +
      recordMetadata(record, fields))
  ).join('') + '</div>';
}

function resumeSection(title, content) {
  return content ? '<section class="resume-section"><h2>' + esc(title) + '</h2>' + content + '</section>' : '';
}

function resumeContent(p) {
  const paragraph = value => value ? '<p>' + esc(value) + '</p>' : '';
  const contact = p.links.filter(link => link.name || link.url).map(link =>
    [link.name, link.url].filter(Boolean).join(' · ')
  ).concat(p.location ? [p.location] : []).map(esc).join(' &nbsp; | &nbsp; ');
  const education = [p.degree, p.department, p.institution].filter(Boolean).join(' · ');
  const dates = [p.start, p.end].filter(Boolean).join(' – ');
  const skills = p.skills.map(skill =>
    [skill.name, skill.level ? '(' + skill.level + ')' : ''].filter(Boolean).join(' ')
  ).filter(Boolean).map(esc).join(', ');
  const projects = p.projects.map(project =>
    '<article class="resume-entry"><h3>' + esc(project.name) + '</h3>' +
    paragraph([project.category, project.status].filter(Boolean).join(' · ')) +
    paragraph(project.description) +
    (project.technologies ? paragraph('Technologies: ' + project.technologies) : '') +
    (project.repository ? paragraph('Repository: ' + project.repository) : '') + '</article>'
  ).join('');
  const certifications = p.certifications.map(item =>
    '<article class="resume-entry"><h3>' + esc(item.name) + '</h3>' +
    paragraph([item.issuer, item.date].filter(Boolean).join(' · ')) +
    paragraph(item.url) + '</article>'
  ).join('');
  const achievements = p.achievements.map(item =>
    '<article class="resume-entry"><h3>' + esc(item.name) + '</h3>' +
    paragraph(item.date) + paragraph(item.description) + '</article>'
  ).join('');
  return '<div class="resume-sheet"><header class="resume-header"><h1>' + esc(p.name) +
    '</h1>' + paragraph(p.headline) + (contact ? '<div class="resume-contact">' + contact + '</div>' : '') +
    '</header>' + resumeSection('Profile', paragraph(p.bio)) +
    resumeSection('Education', paragraph(education) + paragraph(dates ? dates + ' (expected)' : '')) +
    resumeSection('Skills', skills ? '<p>' + skills + '</p>' : '') +
    resumeSection('Projects', projects) + resumeSection('Certifications', certifications) +
    resumeSection('Achievements', achievements) + '</div>';
}
