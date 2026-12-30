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
  j('bác sĩ', 'bệnh viện', 'phòng khám răng, phòng thí nghiệm, hiệu thuốc'),
  j('nha sĩ', 'phòng khám răng', 'bệnh viện'),
  j('dược sĩ', 'hiệu thuốc', 'bệnh viện, phòng thí nghiệm'),
  j('đầu bếp', 'nhà hàng', 'trường học, nhà trẻ, bệnh viện, nhà máy, tàu biển, sân bay'),
  j('nông dân', 'ruộng lúa', 'đồng cỏ, chợ'),
  j('người chăn bò', 'đồng cỏ', 'ruộng lúa'),
  j('ngư dân', 'biển', 'tàu biển, đáy biển, chợ'),
  j('thuỷ thủ', 'tàu biển', 'biển'),
  j('thợ lặn', 'đáy biển', 'biển, tàu biển'),
  j('phi công', 'sân bay'),
  j('bác lái tàu hoả', 'nhà ga'),
  j('ca sĩ', 'sân khấu', 'rạp xiếc, nhà hàng'),
  j('chú hề', 'rạp xiếc', 'sân khấu'),
  j('hoạ sĩ', 'xưởng vẽ', 'sân khấu'),
  j('cầu thủ', 'sân bóng'),
  j('thợ mộc', 'xưởng gỗ', 'công trường, nhà máy'),
  j('thợ xây', 'công trường', 'nhà máy'),
  j('công nhân', 'nhà máy', 'công trường, xưởng gỗ, nhà ga'),
  j('thợ may', 'tiệm quần áo', 'nhà máy, chợ'),
  j('cô bán rau', 'chợ', 'ngã tư'),
  j('chú cảnh sát', 'ngã tư', 'sân bay, nhà ga, chợ, sân bóng, biển, tàu biển'),
  j('chú kiểm lâm', 'khu rừng'),
  j(
    'nhà khoa học',
    'phòng thí nghiệm',
    'trường học, bệnh viện, nhà máy, biển, đáy biển, tàu biển, khu rừng, ruộng lúa',
  ),
];
