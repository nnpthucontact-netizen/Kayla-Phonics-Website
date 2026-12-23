import type { LangCode } from './translations';

export interface PlaygroundCopy {
  navLabel: string;
  modalTitle: string;
  modalSubtitle: string;
  parkHeadline: string;
  parkBody: string;
  visitShopNote: string;
  visitShopCta: string;
  visitSchoolCta: string;
}

export const PLAYGROUND_COPY: Record<LangCode, PlaygroundCopy> = {
  vi: {
    navLabel: 'Khu vui chơi',
    modalTitle: 'Khu Vui Chơi',
    modalSubtitle: 'Góc công viên xanh nhỏ xinh trong thị trấn Kayla Phonics',
    parkHeadline: 'Một khoảng sân nắng yên bình cho các bé ghé chơi',
    parkBody:
      'Khu vui chơi hiện được giữ làm khoảng sân thư giãn của thị trấn để sau này mở thêm các hoạt động tương tác mới. Ba mẹ đang tìm sách tranh, thẻ Phonics hoặc học cụ để mua cho bé có thể ghé Tiệm học liệu nhé!',
    visitShopNote: 'Bạn muốn xem các kệ sách và học cụ gợi ý trên Shopee?',
    visitShopCta: 'Ghé Tiệm học liệu',
    visitSchoolCta: 'Xem Trường Học Vui',
  },
  en: {
    navLabel: 'Playground',
    modalTitle: 'Playground',
    modalSubtitle: 'A sunny garden park corner in Kayla Phonics Town',
    parkHeadline: 'A quiet little park saved for future adventures',
    parkBody:
      'Our Playground stays peacefully open as a green corner of town for future interactive games. Looking for picture books, phonics cards, or Montessori tools? Visit our Shop House!',
    visitShopNote: 'Looking for recommended books and learning materials on Shopee?',
    visitShopCta: 'Visit Shop House',
    visitSchoolCta: 'Explore School of Joy',
  },
  ko: {
    navLabel: '놀이터',
    modalTitle: '놀이터',
    modalSubtitle: '케일라 파닉스 마을의 햇살 가득한 작은 공원',
    parkHeadline: '앞으로의 즐거운 활동을 위해 남겨둔 마을 쉼터',
    parkBody:
      '놀이터는 앞으로 새로운 활동 공간을 열 수 있도록 편안한 공원으로 유지하고 있어요. 영어 그림책과 교구를 찾으신다면 교재 상점(Shop House)을 방문해 보세요!',
    visitShopNote: 'Shopee 추천 그림책과 교구가 궁금하신가요?',
    visitShopCta: '교재 상점 가기',
    visitSchoolCta: '기쁨 학교 보기',
  },
  zh: {
    navLabel: '游乐场',
    modalTitle: '游乐场',
    modalSubtitle: 'Kayla Phonics 小镇里充满阳光的小公园',
    parkHeadline: '为未来互动活动保留的小镇绿地',
    parkBody:
      '游乐场目前作为安静放松的公园角落保留，方便之后拓展更多趣味内容。如果想浏览绘本与学习教具推荐，欢迎前往教具小铺（Shop House）！',
    visitShopNote: '想查看推荐的 Shopee 绘本和教具吗？',
    visitShopCta: '前往教具小铺',
    visitSchoolCta: '浏览欢乐学堂',
  },
  ja: {
    navLabel: 'プレイグラウンド',
    modalTitle: 'プレイグラウンド',
    modalSubtitle: 'Kayla Phonicsの町にある陽だまりの小さな公園',
    parkHeadline: 'これからの楽しい企画のために残した町の広場',
    parkBody:
      'プレイグラウンドは今後の新しい体験コーナーのために、のんびりとした公園として残しています。絵本や教材のおすすめは教材ショップ（Shop House）でご覧いただけます！',
    visitShopNote: 'Shopeeでおすすめの絵本や教材をお探しですか？',
    visitShopCta: '教材ショップへ',
    visitSchoolCta: 'よろこび学園を見る',
  },
};
