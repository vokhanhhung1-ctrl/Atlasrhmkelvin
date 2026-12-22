import { LessonDefinition } from '../types/anatomy';

const PAPER_BG = '#eef1f4';

export const LESSON_1: LessonDefinition = {
  id: 'lesson-1',
  order: 1,
  shortTitle: 'Bài 1 · Thiết đồ đứng dọc',
  title: 'Bài 1: Xương Sọ - Thiết Đồ Đứng Dọc & Thành Mũi Bên',
  subtitle: 'Thiết đồ đứng dọc qua hộp sọ và thành mũi bên khi loại bỏ vách mũi',
  imageUrl:
    '/assets/aistudio/1797524273141_46013404408295079_7836416919689208260_686cf3560750b8b5708d5f81f1911153_b3b6f9ee.jpg',
  defaultTransform: {
    cropTop: 5.5,
    cropRight: 3.0,
    cropBottom: 4.5,
    cropLeft: 3.0,
    rotation: -0.4,
    brightness: 105,
    contrast: 108,
    paperClean: 45,
  },
  defaultLabels: [
    // === PHẦN TRÊN: THIẾT ĐỒ ĐỨNG DỌC ===
    // Nhóm Xương bướm
    { id: 'l1-g-buom', answer: 'Xương bướm', group: 'Xương bướm', isBoldGroup: true, x: 8.5, y: 1.0, width: 10.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-canh-lon', answer: 'Cánh lớn', group: 'Xương bướm', x: 10.5, y: 3.2, width: 8.5, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-canh-nho', answer: 'Cánh nhỏ', group: 'Xương bướm', x: 10.0, y: 5.2, width: 9.0, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-mom-yen-truoc', answer: 'Mỏm yên trước', group: 'Xương bướm', x: 5.8, y: 7.2, width: 13.0, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-ong-thi-giac', answer: 'Ống thị giác', group: 'Xương bướm', x: 8.2, y: 9.3, width: 10.5, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-ho-yen', answer: 'Hố yên', group: 'Xương bướm', x: 11.8, y: 11.3, width: 6.9, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-xoang-buom', answer: 'Xoang bướm', group: 'Xương bướm', x: 8.0, y: 13.3, width: 10.7, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-than-buom', answer: 'Thân', group: 'Xương bướm', x: 12.8, y: 15.2, width: 5.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-manh-chan-buom', answer: 'Mảnh trong và ngoài của mỏm chân bướm', group: 'Xương bướm', x: 5.2, y: 17.3, width: 13.4, height: 4.5, bgColor: PAPER_BG, align: 'right' },

    // Nhóm Xương trán
    { id: 'l1-g-tran', answer: 'Xương trán', group: 'Xương trán', isBoldGroup: true, x: 8.5, y: 22.3, width: 9.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-xoang-tran', answer: 'Xoang trán', group: 'Xương trán', x: 8.5, y: 24.4, width: 9.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },

    // Nhóm Xương sàng
    { id: 'l1-g-sang', answer: 'Xương sàng', group: 'Xương sàng', isBoldGroup: true, x: 8.0, y: 26.8, width: 10.2, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-mao-ga', answer: 'Mào gà', group: 'Xương sàng', x: 11.0, y: 28.9, width: 7.2, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-manh-sang', answer: 'Mảnh sàng', group: 'Xương sàng', x: 8.2, y: 31.4, width: 9.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-manh-thang-dung', answer: 'Mảnh thẳng đứng (vách mũi xương)', group: 'Xương sàng', x: 3.0, y: 33.7, width: 15.0, height: 3.4, bgColor: PAPER_BG, align: 'right' },

    // Nhãn đơn bên trái / dưới
    { id: 'l1-xuong-mui', answer: 'Xương mũi', group: 'Xương mặt', x: 8.0, y: 37.9, width: 9.8, height: 1.9, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-xoan-mui-duoi', answer: 'Xương xoăn mũi dưới', group: 'Xương mặt', x: 2.5, y: 40.8, width: 17.0, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-xuong-la-mia', answer: 'Xương lá mía (vách mũi xương)', group: 'Xương mặt', x: 27.2, y: 53.0, width: 14.0, height: 3.3, bgColor: PAPER_BG, align: 'center' },
    { id: 'l1-xuong-khau-cai', answer: 'Xương khẩu cái', group: 'Xương mặt', x: 38.6, y: 51.0, width: 12.2, height: 2.1, bgColor: PAPER_BG, align: 'center' },

    // Nhóm Xương hàm trên
    { id: 'l1-g-ham-tren', answer: 'Xương hàm trên', group: 'Xương hàm trên', isBoldGroup: true, x: 4.0, y: 44.8, width: 13.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-gai-mui-truoc', answer: 'Gai mũi trước', group: 'Xương hàm trên', x: 5.8, y: 47.2, width: 11.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-mat-mui', answer: 'Mặt mũi', group: 'Xương hàm trên', x: 9.5, y: 49.6, width: 7.8, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-ong-rang-cua', answer: 'Ống răng cửa', group: 'Xương hàm trên', x: 5.8, y: 51.9, width: 11.4, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-mom-khau-cai', answer: 'Mỏm khẩu cái', group: 'Xương hàm trên', x: 5.0, y: 54.2, width: 12.0, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-mom-huyet-rang', answer: 'Mỏm huyệt răng', group: 'Xương hàm trên', x: 3.2, y: 56.5, width: 13.8, height: 2.1, bgColor: PAPER_BG, align: 'right' },

    // Phía trên & Nhóm Xương thái dương
    { id: 'l1-duong-khop-vanh', answer: 'Đường khớp vành', group: 'Vòm sọ', x: 26.5, y: 6.4, width: 13.2, height: 2.2, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-ranh-mach-mang-nao-giua', answer: 'Rãnh các nhánh của mạch màng não giữa', group: 'Vòm sọ', x: 39.2, y: 4.3, width: 12.8, height: 4.5, bgColor: PAPER_BG, align: 'center' },
    { id: 'l1-xuong-dinh', answer: 'Xương đỉnh', group: 'Vòm sọ', x: 52.8, y: 4.2, width: 9.0, height: 2.0, bgColor: PAPER_BG, align: 'center' },
    { id: 'l1-g-thai-duong', answer: 'Xương thái dương', group: 'Xương thái dương', isBoldGroup: true, x: 59.8, y: 1.2, width: 13.8, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-phan-trai', answer: 'Phần trai', group: 'Xương thái dương', x: 62.8, y: 3.3, width: 7.8, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-phan-da', answer: 'Phần đá', group: 'Xương thái dương', x: 65.8, y: 5.9, width: 7.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-lo-tai-trong', answer: 'Lỗ tai trong', group: 'Xương thái dương', x: 69.0, y: 8.3, width: 10.0, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-ranh-xoang-da-tren', answer: 'Rãnh xoang đá trên', group: 'Xương thái dương', x: 72.5, y: 9.9, width: 16.0, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-cong-tien-dinh', answer: 'Lỗ ngoài của cống tiền đình', group: 'Xương thái dương', x: 75.5, y: 12.2, width: 13.0, height: 3.3, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-ranh-xoang-xich-ma', answer: 'Rãnh xoang xích-ma', group: 'Xương thái dương', x: 77.0, y: 15.8, width: 16.5, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-duong-khop-lamda', answer: 'Đường khớp lăm-đa', group: 'Vòm sọ', x: 79.0, y: 20.1, width: 16.5, height: 2.1, bgColor: PAPER_BG, align: 'left' },

    // Nhóm Xương chẩm
    { id: 'l1-g-cham', answer: 'Xương chẩm', group: 'Xương chẩm', isBoldGroup: true, x: 80.5, y: 23.4, width: 11.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-ranh-xoang-ngang', answer: 'Rãnh xoang ngang', group: 'Xương chẩm', x: 80.0, y: 26.5, width: 15.5, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-u-cham-ngoai', answer: 'Ụ chẩm ngoài', group: 'Xương chẩm', x: 80.2, y: 30.1, width: 12.8, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-lo-tinh-mach-canh', answer: 'Lỗ tĩnh mạch cảnh', group: 'Xương chẩm', x: 80.2, y: 33.7, width: 15.8, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-ranh-xoang-da-duoi', answer: 'Rãnh xoang đá dưới', group: 'Xương chẩm', x: 79.2, y: 37.5, width: 16.5, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-ong-ha-thiet', answer: 'Ống hạ thiệt', group: 'Xương chẩm', x: 76.6, y: 41.4, width: 11.5, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-lo-lon', answer: 'Lỗ lớn', group: 'Xương chẩm', x: 72.5, y: 45.1, width: 7.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-loi-cau', answer: 'Lồi cầu', group: 'Xương chẩm', x: 68.5, y: 48.8, width: 7.8, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-phan-nen', answer: 'Phần nền', group: 'Xương chẩm', x: 64.2, y: 52.5, width: 8.8, height: 2.0, bgColor: PAPER_BG, align: 'left' },

    // === PHẦN DƯỚI: THÀNH MŨI BÊN VỚI VÁCH MŨI ĐƯỢC LOẠI BỎ ===
    { id: 'l1-b-xuong-tran', answer: 'Xương trán', group: 'Thành mũi bên', x: 47.0, y: 59.3, width: 10.5, height: 2.0, bgColor: PAPER_BG, align: 'center' },
    { id: 'l1-b-lo-xoang-buom', answer: 'Lỗ xoang bướm', group: 'Thành mũi bên', x: 69.0, y: 61.2, width: 13.8, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-xuong-mui', answer: 'Xương mũi', group: 'Thành mũi bên', x: 17.0, y: 61.5, width: 9.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-g-sang', answer: 'Xương sàng', group: 'Thành mũi bên', isBoldGroup: true, x: 16.5, y: 64.2, width: 10.0, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-manh-sang', answer: 'Mảnh sàng', group: 'Thành mũi bên', x: 16.8, y: 66.6, width: 9.6, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-xoan-mui-tren', answer: 'Xoăn mũi trên', group: 'Thành mũi bên', x: 14.0, y: 69.1, width: 12.2, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-xoan-mui-giua', answer: 'Xoăn mũi giữa', group: 'Thành mũi bên', x: 13.8, y: 71.7, width: 12.5, height: 2.0, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-xuong-le', answer: 'Xương lệ', group: 'Thành mũi bên', x: 17.2, y: 73.8, width: 9.2, height: 2.1, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-xoan-mui-duoi', answer: 'Xương xoăn mũi dưới', group: 'Thành mũi bên', x: 7.5, y: 76.2, width: 18.8, height: 2.2, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-g-ham-tren', answer: 'Xương hàm trên', group: 'Thành mũi bên', isBoldGroup: true, x: 12.0, y: 79.8, width: 14.2, height: 2.1, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-mat-mui', answer: 'Mặt mũi', group: 'Thành mũi bên', x: 16.5, y: 82.2, width: 9.8, height: 2.1, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-mom-khau-cai', answer: 'Mỏm khẩu cái', group: 'Thành mũi bên', x: 12.5, y: 84.7, width: 13.8, height: 2.1, bgColor: PAPER_BG, align: 'right' },
    { id: 'l1-b-mom-huyet-rang', answer: 'Mỏm huyệt răng', group: 'Thành mũi bên', x: 10.5, y: 87.2, width: 15.8, height: 2.2, bgColor: PAPER_BG, align: 'right' },

    // Bên phải & dưới
    { id: 'l1-b-lo-buom-khau-cai', answer: 'Lỗ bướm - khẩu cái', group: 'Thành mũi bên', x: 69.0, y: 66.0, width: 17.5, height: 2.2, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-g-buom', answer: 'Xương bướm', group: 'Thành mũi bên', isBoldGroup: true, x: 69.2, y: 73.8, width: 12.0, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-than', answer: 'Thân', group: 'Thành mũi bên', x: 69.2, y: 76.5, width: 7.2, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    {
      id: 'l1-b-trong',
      answer: 'Trong (mảnh của mỏm chân bướm)',
      acceptedAnswers: ['Trong', 'Mảnh trong', 'Mảnh trong của mỏm chân bướm'],
      group: 'Thành mũi bên',
      x: 69.2,
      y: 78.6,
      width: 20.5,
      height: 2.2,
      bgColor: PAPER_BG,
      align: 'left',
    },
    {
      id: 'l1-b-ngoai',
      answer: 'Ngoài (mảnh của mỏm chân bướm)',
      acceptedAnswers: ['Ngoài', 'Mảnh ngoài', 'Mảnh ngoài của mỏm chân bướm'],
      group: 'Thành mũi bên',
      x: 69.2,
      y: 80.9,
      width: 21.0,
      height: 2.2,
      bgColor: PAPER_BG,
      align: 'left',
    },
    { id: 'l1-b-moc', answer: 'Móc', group: 'Thành mũi bên', x: 69.2, y: 83.2, width: 8.0, height: 2.1, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-manh-thang-dung', answer: 'Mảnh thẳng đứng', group: 'Thành mũi bên', x: 55.2, y: 87.2, width: 14.5, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-manh-ngang', answer: 'Mảnh ngang', group: 'Thành mũi bên', x: 55.2, y: 89.4, width: 11.8, height: 2.0, bgColor: PAPER_BG, align: 'left' },
    { id: 'l1-b-g-khau-cai', answer: 'Xương khẩu cái', group: 'Thành mũi bên', isBoldGroup: true, x: 69.8, y: 88.8, width: 13.5, height: 2.2, bgColor: PAPER_BG, align: 'left' },
  ],
};
