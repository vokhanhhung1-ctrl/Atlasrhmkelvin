import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeVietnamese,
  buildAcceptedVariants,
  checkAnatomyAnswer,
  getFirstLetterHint,
} from './grading';

test('normalizeVietnamese strips diacritics, converts đ, lowercases, and normalizes hyphens/spaces', () => {
  assert.equal(normalizeVietnamese('  Cánh   lớn  '), 'canh lon');
  assert.equal(normalizeVietnamese('Lỗ bướm - khẩu cái'), 'lo buom khau cai');
  assert.equal(normalizeVietnamese('Đường khớp lăm-đa'), 'duong khop lam da');
  assert.equal(normalizeVietnamese('RÃNH XOANG XÍCH-MA'), 'ranh xoang xich ma');
});

test('checkAnatomyAnswer accepts case/accent/hyphen insensitive full matches', () => {
  assert.equal(checkAnatomyAnswer('canh lon', 'Cánh lớn'), true);
  assert.equal(checkAnatomyAnswer('CANH LON', 'Cánh lớn'), true);
  assert.equal(checkAnatomyAnswer('Cánh lớn', 'Cánh lớn'), true);
  assert.equal(checkAnatomyAnswer('lo buom khau cai', 'Lỗ bướm - khẩu cái'), true);
  assert.equal(checkAnatomyAnswer('duong khop lam da', 'Đường khớp lăm-đa'), true);
});

test('checkAnatomyAnswer enforces full word completeness (rejects partial/short answers)', () => {
  assert.equal(checkAnatomyAnswer('cánh', 'Cánh lớn'), false);
  assert.equal(checkAnatomyAnswer('canh', 'Cánh lớn'), false);
  assert.equal(checkAnatomyAnswer('lo', 'Lỗ bướm - khẩu cái'), false);
  assert.equal(checkAnatomyAnswer('khuyet', 'Khuyết (lỗ) trên ổ mắt'), false);
  assert.equal(checkAnatomyAnswer('', 'Cánh lớn'), false);
});

test('checkAnatomyAnswer supports inline parenthetical replacement and omission', () => {
  const label = 'Khuyết (lỗ) trên ổ mắt';
  assert.equal(checkAnatomyAnswer('Khuyết trên ổ mắt', label), true);
  assert.equal(checkAnatomyAnswer('lo tren o mat', label), true);
  assert.equal(checkAnatomyAnswer('khuyet lo tren o mat', label), true);
  assert.equal(checkAnatomyAnswer('lo', label), false);

  const optic = 'Ống (lỗ) thị giác';
  assert.equal(checkAnatomyAnswer('ong thi giac', optic), true);
  assert.equal(checkAnatomyAnswer('lo thi giac', optic), true);
  assert.equal(checkAnatomyAnswer('ong lo thi giac', optic), true);
});

test('checkAnatomyAnswer supports trailing multi-word synonyms while blocking bone qualifiers alone', () => {
  const asterion = 'Điểm thóp sau bên (điểm sao)';
  assert.equal(checkAnatomyAnswer('diem thop sau ben', asterion), true);
  assert.equal(checkAnatomyAnswer('diem sao', asterion), true);
  assert.equal(checkAnatomyAnswer('diem thop sau ben diem sao', asterion), true);

  const vomer = 'Mảnh thẳng đứng (vách mũi xương)';
  assert.equal(checkAnatomyAnswer('manh thang dung', vomer), true);
  assert.equal(checkAnatomyAnswer('vach mui xuong', vomer), true);

  const orbital = 'Mặt ổ mắt (xương trán)';
  assert.equal(checkAnatomyAnswer('mat o mat', orbital), true);
  assert.equal(checkAnatomyAnswer('mat o mat xuong tran', orbital), true);
  assert.equal(checkAnatomyAnswer('xuong tran', orbital), false);
});

test('checkAnatomyAnswer supports custom extra accepted answers', () => {
  assert.equal(
    checkAnatomyAnswer('ranh voi nhi', 'Rãnh cho vòi nhĩ (hầu nhĩ, Eustach)', ['Rãnh vòi nhĩ']),
    true,
  );
  assert.equal(
    checkAnatomyAnswer('ranh cho eustach', 'Rãnh cho vòi nhĩ (hầu nhĩ, Eustach)'),
    true,
  );
});

test('buildAcceptedVariants returns non-empty normalized list', () => {
  const variants = buildAcceptedVariants('Đầu (chỏm) mỏm lồi cầu');
  assert.ok(variants.includes('dau mom loi cau'));
  assert.ok(variants.includes('chom mom loi cau'));
  assert.ok(variants.includes('dau chom mom loi cau'));
});

test('getFirstLetterHint returns initials and word count', () => {
  assert.equal(getFirstLetterHint('Cánh lớn'), 'C... l... (2 từ)');
  assert.equal(getFirstLetterHint('Lỗ bướm - khẩu cái'), 'L... b... k... c... (4 từ)');
  assert.equal(getFirstLetterHint('Khuyết (lỗ) trên ổ mắt'), 'K... t... ổ... m... (4 từ)');
});
