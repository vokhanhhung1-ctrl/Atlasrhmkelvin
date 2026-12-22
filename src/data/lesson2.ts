import { LessonDefinition } from '../types/anatomy';

const PAPER_BG = '#eef1f4';

export const LESSON_2: LessonDefinition = {
  id: 'lesson-2',
  order: 2,
  shortTitle: 'Bài 2 · Mặt dưới nền sọ',
  title: 'Bài 2: Mặt Dưới Nền Sọ',
  subtitle: 'Các cấu trúc xương, lỗ thần kinh - mạch máu và mốc giải phẫu nền sọ ngoài',
  imageUrl:
    '/assets/aistudio/1797524273158_46013404408295079_7836416919689208260_dfb1da80b02a3ea0faee627570d8b727_f50ae1e2.jpg',
  defaultTransform: {
    cropTop: 1.5,
    cropRight: 4.0,
    cropBottom: 4.0,
    cropLeft: 5.0,
    rotation: -0.5,
    brightness: 106,
    contrast: 108,
    paperClean: 50,
  },
  defaultLabels: [
    // Nhóm Xương hàm trên
    { id: 'l2-g-ham-tren', answer: 'Xương hàm trên', group: 'Xương hàm trên', isBoldGroup: true, x: 26.8, y: 1.1, width: 13.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ho-rang-cua', answer: 'Hố răng cửa', group: 'Xương hàm trên', x: 29.2, y: 3.4, width: 10.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mom-khau-cai', answer: 'Mỏm khẩu cái', group: 'Xương hàm trên', x: 27.6, y: 5.5, width: 12.1, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-duong-khop-khau-cai-giua', answer: 'Đường khớp khẩu cái giữa', group: 'Xương hàm trên', x: 18.2, y: 7.5, width: 21.3, height: 2.1, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mom-go-ma-ht', answer: 'Mỏm gò má', group: 'Xương hàm trên', x: 29.2, y: 9.8, width: 10.3, height: 2.0, bgColor: PAPER_BG, align: 'right' },

    // Nhãn đơn
    { id: 'l2-xuong-go-ma', answer: 'Xương gò má', group: 'Xương mặt', x: 26.2, y: 11.9, width: 11.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-xuong-tran', answer: 'Xương trán', group: 'Xương sọ', x: 26.0, y: 14.0, width: 9.8, height: 2.0, bgColor: PAPER_BG, align: 'right' },

    // Nhóm Xương bướm
    { id: 'l2-g-buom', answer: 'Xương bướm', group: 'Xương bướm', isBoldGroup: true, x: 17.8, y: 16.0, width: 10.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-moc', answer: 'Móc', group: 'Xương bướm', x: 28.8, y: 19.7, width: 5.2, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-manh-trong', answer: 'Mảnh trong', group: 'Xương bướm', x: 23.5, y: 21.4, width: 10.4, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ho-chan-buom', answer: 'Hố chân bướm', group: 'Xương bướm', x: 21.0, y: 23.1, width: 12.8, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-manh-ngoai', answer: 'Mảnh ngoài', group: 'Xương bướm', x: 23.2, y: 24.9, width: 10.6, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ho-thuyen', answer: 'Hố thuyền', group: 'Xương bướm', x: 24.5, y: 26.6, width: 9.3, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-canh-lon', answer: 'Cánh lớn', group: 'Xương bướm', x: 25.5, y: 28.3, width: 8.3, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-lo-bau-duc', answer: 'Lỗ bầu dục', group: 'Xương bướm', x: 23.8, y: 30.0, width: 10.0, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-lo-gai', answer: 'Lỗ gai', group: 'Xương bướm', x: 27.6, y: 31.8, width: 6.2, height: 1.7, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-gai', answer: 'Gai', group: 'Xương bướm', x: 29.4, y: 33.6, width: 4.4, height: 1.7, bgColor: PAPER_BG, align: 'right' },

    // Nhóm Xương thái dương
    { id: 'l2-g-thai-duong', answer: 'Xương thái dương', group: 'Xương thái dương', isBoldGroup: true, x: 16.5, y: 36.2, width: 14.5, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mom-go-ma-td', answer: 'Mỏm gò má', group: 'Xương thái dương', x: 22.8, y: 38.3, width: 10.5, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-cu-khop', answer: 'Củ khớp', group: 'Xương thái dương', x: 25.5, y: 40.3, width: 7.8, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ho-ham-duoi', answer: 'Hố hàm dưới', group: 'Xương thái dương', x: 21.8, y: 42.2, width: 11.5, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mom-tram', answer: 'Mỏm trâm', group: 'Xương thái dương', x: 23.8, y: 44.1, width: 9.2, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-khe-da-nhi', answer: 'Khe đá nhĩ', group: 'Xương thái dương', x: 23.0, y: 46.0, width: 10.0, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ong-dm-canh', answer: 'Ống động mạch cảnh', group: 'Xương thái dương', x: 14.5, y: 47.9, width: 18.5, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-tieu-quan-nhi', answer: 'Tiểu quản nhĩ', group: 'Xương thái dương', x: 20.5, y: 49.8, width: 12.2, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-lo-tai-ngoai', answer: 'Lỗ tai ngoài', group: 'Xương thái dương', x: 22.2, y: 51.7, width: 10.5, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-tieu-quan-chum', answer: 'Tiểu quản chũm', group: 'Xương thái dương', x: 18.5, y: 53.6, width: 14.2, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mom-chum', answer: 'Mỏm chũm', group: 'Xương thái dương', x: 22.2, y: 55.6, width: 10.2, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-lo-tram-chum', answer: 'Lỗ trâm chũm', group: 'Xương thái dương', x: 20.2, y: 57.5, width: 12.2, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-phan-da', answer: 'Phần đá', group: 'Xương thái dương', x: 24.5, y: 59.5, width: 7.8, height: 1.8, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ranh-chum-nhi-than', answer: 'Rãnh chũm của cơ nhị thân', group: 'Xương thái dương', x: 8.8, y: 61.5, width: 23.5, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ranh-dm-cham', answer: 'Rãnh động mạch chẩm', group: 'Xương thái dương', x: 12.2, y: 63.5, width: 20.0, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    {
      id: 'l2-ho-tm-canh',
      answer: 'Hố tĩnh mạch cảnh (Lỗ tĩnh mạch cảnh ở sâu trong hố)',
      acceptedAnswers: ['Hố tĩnh mạch cảnh', 'Lỗ tĩnh mạch cảnh'],
      group: 'Xương thái dương',
      x: 2.5,
      y: 65.6,
      width: 29.5,
      height: 3.4,
      bgColor: PAPER_BG,
      align: 'right',
    },
    { id: 'l2-lo-chum', answer: 'Lỗ chũm', group: 'Xương thái dương', x: 23.8, y: 69.5, width: 8.2, height: 1.9, bgColor: PAPER_BG, align: 'right' },

    // Nhãn đơn
    { id: 'l2-xuong-dinh', answer: 'Xương đỉnh', group: 'Vòm sọ', x: 21.2, y: 71.6, width: 10.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },

    // Nhóm Xương chẩm
    { id: 'l2-g-cham', answer: 'Xương chẩm', group: 'Xương chẩm', isBoldGroup: true, x: 25.5, y: 74.6, width: 11.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ong-ha-thiet', answer: 'Ống hạ thiệt', group: 'Xương chẩm', x: 25.2, y: 76.8, width: 11.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-loi-cau-cham', answer: 'Lồi cầu chẩm', group: 'Xương chẩm', x: 24.4, y: 78.8, width: 12.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-ong-ho-loi-cau', answer: 'Ống và hố lồi cầu', group: 'Xương chẩm', x: 20.5, y: 80.9, width: 16.0, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-phan-nen', answer: 'Phần nền', group: 'Xương chẩm', x: 27.2, y: 83.0, width: 9.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-cu-hau', answer: 'Củ hầu', group: 'Xương chẩm', x: 29.2, y: 85.1, width: 7.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-lo-lon', answer: 'Lỗ lớn', group: 'Xương chẩm', x: 29.8, y: 87.2, width: 6.6, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-duong-gay-duoi', answer: 'Đường gáy dưới', group: 'Xương chẩm', x: 22.0, y: 89.2, width: 14.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-mao-cham-ngoai', answer: 'Mào chẩm ngoài', group: 'Xương chẩm', x: 20.8, y: 91.3, width: 15.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-duong-gay-tren', answer: 'Đường gáy trên', group: 'Xương chẩm', x: 22.0, y: 93.4, width: 14.0, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l2-u-cham-ngoai', answer: 'Ụ chẩm ngoài', group: 'Xương chẩm', x: 23.0, y: 95.6, width: 13.0, height: 2.1, bgColor: PAPER_BG, align: 'right' },

    // Cột bên phải
    { id: 'l2-duong-khop-khau-cai-ngang', answer: 'Đường khớp khẩu cái ngang', group: 'Khẩu cái & Nền sọ', x: 82.0, y: 11.4, width: 15.8, height: 3.4, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-g-khau-cai', answer: 'Xương khẩu cái', group: 'Xương khẩu cái', isBoldGroup: true, x: 81.8, y: 16.8, width: 14.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-manh-ngang', answer: 'Mảnh ngang', group: 'Xương khẩu cái', x: 83.6, y: 18.8, width: 12.2, height: 1.9, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-lo-khau-cai-lon', answer: 'Lỗ khẩu cái lớn', group: 'Xương khẩu cái', x: 83.6, y: 20.7, width: 14.5, height: 1.9, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-mom-thap', answer: 'Mỏm tháp', group: 'Xương khẩu cái', x: 83.6, y: 22.5, width: 10.5, height: 1.9, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-lo-khau-cai-be', answer: 'Lỗ khẩu cái bé', group: 'Xương khẩu cái', x: 83.6, y: 24.4, width: 14.0, height: 1.9, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-gai-mui-sau', answer: 'Gai mũi sau', group: 'Xương khẩu cái', x: 83.6, y: 26.2, width: 11.8, height: 1.9, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-lo-mui-sau', answer: 'Lỗ mũi sau', group: 'Nền sọ phải', x: 81.6, y: 31.8, width: 11.2, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-xuong-la-mia', answer: 'Xương lá mía', group: 'Nền sọ phải', x: 81.6, y: 34.4, width: 13.0, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l2-canh-la-mia', answer: 'Cánh', group: 'Nền sọ phải', x: 81.6, y: 37.0, width: 7.0, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    {
      id: 'l2-ranh-voi-nhi',
      answer: 'Rãnh cho vòi nhĩ (hầu nhĩ, Eustach)',
      acceptedAnswers: ['Rãnh cho vòi nhĩ', 'Rãnh vòi nhĩ', 'Rãnh cho hầu nhĩ', 'Rãnh cho vòi Eustach'],
      group: 'Nền sọ phải',
      x: 81.6,
      y: 39.4,
      width: 17.5,
      height: 3.3,
      bgColor: PAPER_BG,
      align: 'left',
    },
    { id: 'l2-lo-rach', answer: 'Lỗ rách', group: 'Nền sọ phải', x: 81.6, y: 43.3, width: 8.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
  ],
};
