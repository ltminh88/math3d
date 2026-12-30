// Who works where, for stage 20: each job names the place it is known by,
// and alsoAt the other places of this table where that person works too, so
// the two are never dealt on one card.
import type { JobPlace } from './job-place';

const j = (job: string, place: string, alsoAt = ''): JobPlace => ({
  job,
  place,
  ...(alsoAt ? { alsoAt: alsoAt.split(', ') } : {}),
});

export const JOB_PLACES: readonly JobPlace[] = [
  j('giáo viên', 'trường học', 'nhà trẻ'),
  j('cô mầm non', 'nhà trẻ', 'trường học'),
  j('bác sĩ', 'bệnh viện', 'phòng khám, phòng thí nghiệm'),
  j('y tá', 'phòng khám', 'bệnh viện, trường học, nhà trẻ'),
  j('dược sĩ', 'hiệu thuốc', 'bệnh viện, phòng khám, phòng thí nghiệm'),
  j('đầu bếp', 'nhà hàng', 'trường học, nhà trẻ, bệnh viện, sân bay'),
  j('nông dân', 'ruộng lúa'),
  j('ngư dân', 'biển', 'bến cảng'),
  j('thuyền trưởng', 'bến cảng', 'biển'),
  j('phi công', 'sân bay', 'máy bay'),
  j('tiếp viên hàng không', 'máy bay', 'sân bay'),
  j('lái tàu hoả', 'nhà ga'),
  j('ca sĩ', 'sân khấu', 'nhà hát, phòng thu'),
  j('diễn viên kịch', 'nhà hát', 'sân khấu, phim trường'),
  j('nhạc sĩ', 'phòng thu', 'sân khấu, nhà hát'),
  j('hoạ sĩ', 'xưởng vẽ', 'nhà hát, phim trường'),
  j('cầu thủ', 'sân bóng'),
  j('thợ mộc', 'xưởng gỗ', 'công trường'),
  j('thợ xây', 'công trường'),
  j('chú hề', 'rạp xiếc', 'sân khấu, nhà hát'),
  j('đạo diễn', 'phim trường', 'sân khấu, nhà hát, rạp xiếc'),
  j('nhà khoa học', 'phòng thí nghiệm', 'trường học, bệnh viện, ruộng lúa, biển'),
];
