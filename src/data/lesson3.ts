import { LessonDefinition } from '../types/anatomy';

// Region-matched colors from Netter Plate (Mặt Trong Nền Sọ)
const BG_TRAN = '#92abbc';
const BG_SANG = '#a1a1a3';
const BG_BUOM = '#c4a96b';
const BG_THAI_DUONG = '#be948e';
const BG_DINH = '#b2b5aa';
const BG_CHAM = '#9f8ea6';
const BG_PAPER = '#eff2f5';

export const LESSON_3: LessonDefinition = {
  id: 'lesson-3',
  order: 3,
  shortTitle: 'Bài 3 · Mặt trong nền sọ',
  title: 'Bài 3: Mặt Trong Nền Sọ (Hố Sọ Trước, Giữa, Sau)',
  subtitle: 'Các khung nhóm xương theo mã màu Netter và phân khu 3 hố sọ',
  imageUrl:
    '/assets/aistudio/1797524273174_46013404408295079_7836416919689208260_e4dab33b1f7c339bc491655b4521addb_f9e7a7be.jpg',
  defaultTransform: {
    cropTop: 2.0,
    cropRight: 1.5,
    cropBottom: 2.5,
    cropLeft: 3.0,
    rotation: 1.5,
    brightness: 102,
    contrast: 112,
    paperClean: 35,
  },
  defaultLabels: [
    // Khung Xương trán (Xanh dương xám)
    { id: 'l3-g-tran', answer: 'Xương trán', group: 'Xương trán', isBoldGroup: true, x: 20.0, y: 1.3, width: 15.2, height: 1.9, bgColor: BG_TRAN, align: 'right' },
    { id: 'l3-ranh-xoang-doc-tren-t', answer: 'Rãnh của xoang dọc trên', group: 'Xương trán', x: 10.5, y: 3.1, width: 24.8, height: 1.8, bgColor: BG_TRAN, align: 'right' },
    { id: 'l3-mao-tran', answer: 'Mào trán', group: 'Xương trán', x: 24.0, y: 4.8, width: 11.2, height: 1.7, bgColor: BG_TRAN, align: 'right' },
    { id: 'l3-ranh-mmn-truoc', answer: 'Rãnh của mạch màng não trước', group: 'Xương trán', x: 5.5, y: 6.4, width: 29.8, height: 1.8, bgColor: BG_TRAN, align: 'right' },
    { id: 'l3-lo-tit', answer: 'Lỗ tịt', group: 'Xương trán', x: 27.5, y: 8.1, width: 7.8, height: 1.7, bgColor: BG_TRAN, align: 'right' },
    { id: 'l3-mat-tren-o-mat', answer: 'Mặt trên của phần ổ mắt', group: 'Xương trán', x: 11.0, y: 9.7, width: 24.5, height: 2.0, bgColor: BG_TRAN, align: 'right' },

    // Khung Xương sàng (Xám)
    { id: 'l3-g-sang', answer: 'Xương sàng', group: 'Xương sàng', isBoldGroup: true, x: 21.0, y: 13.7, width: 14.5, height: 1.9, bgColor: BG_SANG, align: 'right' },
    { id: 'l3-mao-ga', answer: 'Mào gà', group: 'Xương sàng', x: 26.2, y: 15.5, width: 9.4, height: 1.7, bgColor: BG_SANG, align: 'right' },
    { id: 'l3-manh-sang', answer: 'Mảnh sàng', group: 'Xương sàng', x: 23.0, y: 17.2, width: 12.6, height: 1.9, bgColor: BG_SANG, align: 'right' },

    // Khung Xương bướm (Vàng đất)
    { id: 'l3-g-buom', answer: 'Xương bướm', group: 'Xương bướm', isBoldGroup: true, x: 20.5, y: 21.1, width: 15.5, height: 1.9, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-canh-nho', answer: 'Cánh nhỏ', group: 'Xương bướm', x: 24.5, y: 23.0, width: 11.6, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-mom-yen-truoc', answer: 'Mỏm yên trước', group: 'Xương bướm', x: 20.0, y: 24.7, width: 16.2, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-canh-lon', answer: 'Cánh lớn', group: 'Xương bướm', x: 25.5, y: 26.4, width: 10.8, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    {
      id: 'l3-ranh-mmn-giua-tren',
      answer: 'Rãnh của mạch màng não giữa (các nhánh trên)',
      acceptedAnswers: ['Rãnh của mạch màng não giữa', 'Rãnh mạch màng não giữa'],
      group: 'Xương bướm',
      x: 7.5,
      y: 28.1,
      width: 29.0,
      height: 3.3,
      bgColor: BG_BUOM,
      align: 'right',
    },
    { id: 'l3-cau-vai', answer: 'Cầu vai', group: 'Xương bướm', x: 27.0, y: 33.0, width: 9.8, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-ranh-giao-thoa', answer: 'Rãnh giao thoa', group: 'Xương bướm', x: 21.0, y: 34.7, width: 16.0, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-cu-yen', answer: 'Củ yên', group: 'Xương bướm', x: 28.0, y: 36.4, width: 9.0, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-ho-tuyen-yen', answer: 'Hố tuyến yên', group: 'Xương bướm', x: 23.2, y: 38.1, width: 14.0, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-lung-yen', answer: 'Lưng yên', group: 'Xương bướm', x: 26.5, y: 39.8, width: 10.8, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-mom-yen-sau', answer: 'Mỏm yên sau', group: 'Xương bướm', x: 23.2, y: 41.5, width: 14.2, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-ranh-dm-canh-trong', answer: 'Rãnh động mạch cảnh trong', group: 'Xương bướm', x: 10.8, y: 43.2, width: 26.8, height: 1.7, bgColor: BG_BUOM, align: 'right' },
    { id: 'l3-mat-doc-buom', answer: 'Mặt dốc', group: 'Xương bướm', x: 27.5, y: 44.9, width: 10.2, height: 1.7, bgColor: BG_BUOM, align: 'right' },

    // Khung Xương thái dương (Hồng đất - khu vực lóa sáng trong ảnh gốc)
    { id: 'l3-g-thai-duong', answer: 'Xương thái dương', group: 'Xương thái dương', isBoldGroup: true, x: 18.8, y: 48.7, width: 18.8, height: 1.9, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-phan-trai', answer: 'Phần trai', group: 'Xương thái dương', x: 27.0, y: 50.7, width: 11.2, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-ranh-tk-da-be', answer: 'Rãnh thần kinh đá bé', group: 'Xương thái dương', x: 17.2, y: 53.6, width: 21.2, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-ranh-tk-da-lon', answer: 'Rãnh thần kinh đá lớn', group: 'Xương thái dương', x: 16.8, y: 55.5, width: 21.8, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-loi-cung', answer: 'Lồi cung', group: 'Xương thái dương', x: 27.5, y: 57.4, width: 11.2, height: 1.7, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-lom-hach-sinh-ba', answer: 'Lõm hạch sinh ba', group: 'Xương thái dương', x: 21.0, y: 59.2, width: 18.0, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-ranh-xoang-da-tren', answer: 'Rãnh xoang đá trên', group: 'Xương thái dương', x: 19.5, y: 61.0, width: 19.8, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },
    { id: 'l3-ranh-xoang-xich-ma', answer: 'Rãnh xoang xích-ma', group: 'Xương thái dương', x: 19.0, y: 62.9, width: 20.4, height: 1.8, bgColor: BG_THAI_DUONG, align: 'right' },

    // Khung Xương đỉnh (Xanh xám ô liu)
    { id: 'l3-g-dinh', answer: 'Xương đỉnh', group: 'Xương đỉnh', isBoldGroup: true, x: 25.5, y: 67.1, width: 13.8, height: 1.9, bgColor: BG_DINH, align: 'right' },
    {
      id: 'l3-ranh-mmn-giua-dinh',
      answer: 'Rãnh mạch màng não giữa (nhánh đỉnh)',
      acceptedAnswers: ['Rãnh mạch màng não giữa', 'Rãnh của mạch màng não giữa'],
      group: 'Xương đỉnh',
      x: 18.0,
      y: 69.1,
      width: 21.8,
      height: 3.3,
      bgColor: BG_DINH,
      align: 'right',
    },
    { id: 'l3-goc-chum', answer: 'Góc chũm', group: 'Xương đỉnh', x: 28.0, y: 72.5, width: 12.0, height: 1.8, bgColor: BG_DINH, align: 'right' },

    // Khung Xương chẩm (Tím nhạt)
    { id: 'l3-g-cham', answer: 'Xương chẩm', group: 'Xương chẩm', isBoldGroup: true, x: 26.0, y: 76.7, width: 14.2, height: 1.9, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-mat-doc-cham', answer: 'Mặt dốc', group: 'Xương chẩm', x: 30.5, y: 78.6, width: 9.8, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-ranh-xoang-da-duoi', answer: 'Rãnh xoang đá dưới', group: 'Xương chẩm', x: 21.0, y: 80.4, width: 19.8, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-phan-nen', answer: 'Phần nền', group: 'Xương chẩm', x: 30.0, y: 82.2, width: 10.8, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-ranh-mmn-sau', answer: 'Rãnh mạch màng não sau', group: 'Xương chẩm', x: 16.0, y: 84.0, width: 25.2, height: 1.8, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-loi-cau', answer: 'Lồi cầu', group: 'Xương chẩm', x: 32.0, y: 85.8, width: 9.2, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-ranh-xoang-ngang', answer: 'Rãnh xoang ngang', group: 'Xương chẩm', x: 22.5, y: 87.6, width: 19.0, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-ranh-xoang-cham', answer: 'Rãnh xoang chẩm', group: 'Xương chẩm', x: 23.0, y: 89.4, width: 18.8, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-mao-cham-trong', answer: 'Mào chẩm trong', group: 'Xương chẩm', x: 24.5, y: 91.2, width: 17.2, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-u-cham-trong', answer: 'Ụ chẩm trong', group: 'Xương chẩm', x: 27.0, y: 93.0, width: 15.0, height: 1.7, bgColor: BG_CHAM, align: 'right' },
    { id: 'l3-ranh-xoang-doc-tren-c', answer: 'Rãnh xoang dọc trên', group: 'Xương chẩm', x: 21.0, y: 94.8, width: 21.2, height: 1.9, bgColor: BG_CHAM, align: 'right' },

    // Cột bên phải: 3 Hố sọ
    { id: 'l3-ho-so-truoc', answer: 'Hố sọ trước', group: 'Phân khu hố sọ', x: 83.8, y: 17.8, width: 13.8, height: 2.3, bgColor: BG_PAPER, align: 'left' },
    { id: 'l3-ho-so-giua', answer: 'Hố sọ giữa', group: 'Phân khu hố sọ', x: 85.5, y: 33.2, width: 12.6, height: 2.3, bgColor: BG_PAPER, align: 'left' },
    { id: 'l3-ho-so-sau', answer: 'Hố sọ sau', group: 'Phân khu hố sọ', x: 87.4, y: 58.3, width: 11.8, height: 2.4, bgColor: BG_PAPER, align: 'left' },
  ],
};
