export function evaluateAlarms(tags, tagDefs) {
  const alarms = [];
  const now = new Date();

  tagDefs.forEach(tag => {
    const val = tags[tag.id];
    if (val === undefined) return;

    if (val <= tag.dangerLow || val >= tag.dangerHigh) {
      alarms.push({
        id:        `${tag.id}-DANGER-${now.getTime()}`,
        tagId:     tag.id,
        tagName:   tag.name,
        severity:  'DANGER',
        message:   `${tag.name} ${val <= tag.dangerLow ? 'CRITICALLY LOW' : 'CRITICALLY HIGH'}: ${val} ${tag.unit}`,
        value:     val,
        unit:      tag.unit,
        timestamp: now,
        acked:     false,
      });
    } else if (val <= tag.warnLow || val >= tag.warnHigh) {
      alarms.push({
        id:        `${tag.id}-WARN-${now.getTime()}`,
        tagId:     tag.id,
        tagName:   tag.name,
        severity:  'WARNING',
        message:   `${tag.name} ${val <= tag.warnLow ? 'LOW' : 'HIGH'}: ${val} ${tag.unit}`,
        value:     val,
        unit:      tag.unit,
        timestamp: now,
        acked:     false,
      });
    }
  });

  return alarms;
}

export function getTagStatus(tag, value) {
  if (value <= tag.dangerLow || value >= tag.dangerHigh) return 'DANGER';
  if (value <= tag.warnLow   || value >= tag.warnHigh)   return 'WARNING';
  return 'NORMAL';
}