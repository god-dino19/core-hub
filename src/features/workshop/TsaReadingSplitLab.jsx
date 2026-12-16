import { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Highlighter,
  Eraser,
  SearchCheck,
  CheckCircle2,
  RotateCcw,
  BookOpen,
  HelpCircle,
  Zap,
} from 'lucide-react';
import QuestionRenderer from '../exam/QuestionRenderer';
import { isQuestionAnswered, isQuestionCorrect } from '../exam/examUtils';

const PASSAGES = [
  {
    id: 'ssb-ai-energy',
    title: 'Bài 1: Pin Thể Rắn (SSB) & Thách thức Điện năng – Dấu chân nước AI',
    badge: 'Khoa học – Công nghệ • ~900 từ',
    paragraphs: [
      '[0] Trong cuộc đua chuyển dịch sang giao thông điện hóa và tích hợp năng lượng tái tạo, pin Lithium-ion (Li-ion) truyền thống đang tiệm cận giới hạn vật lý cốt lõi. Cấu trúc Li-ion sử dụng chất điện phân lỏng gồm muối lithium hòa tan trong dung môi hữu cơ dễ bay hơi, dễ cháy cùng một màng ngăn polymer mỏng ngăn cách hai điện cực. Khi vận hành ở cường độ cao hoặc sạc siêu nhanh, nhiệt độ tăng kích hoạt phản ứng thoát nhiệt dây chuyền (thermal runaway) gây cháy nổ khó kiểm soát.',
      '[1] Đồng thời, qua hàng trăm chu kỳ sạc – xả, các ion lithium kết tinh không đều trên bề mặt cực âm (anode) than chì tạo thành những tinh thể kim loại sắc nhọn gọi là sợi nhánh dendrite. Khi sợi nhánh dendrite phát triển dài và đâm xuyên qua màng ngăn polymer để chạm sang cực dương (cathode), hiện tượng đoản mạch nội bộ lập tức xảy ra. Giới hạn thương mại về mật độ năng lượng khối lượng của pin Li-ion vì thế bị ghìm quanh ngưỡng 250–300 Wh/kg.',
      '[2] Pin thể rắn (Solid-State Battery — SSB) khắc phục tận gốc hai điểm nghẽn an toàn và mật độ năng lượng này bằng cách thay thế hoàn toàn dung môi lỏng và màng ngăn polymer bằng một lớp chất điện phân rắn (làm từ gốm oxide, sulfide hoặc polymer dẫn điện rắn). Nhờ vách ngăn cơ học cứng cáp triệt tiêu nguy cơ xuyên thủng của dendrite, kỹ sư có thể thay cực âm than chì cồng kềnh bằng kim loại lithium nguyên chất — vật liệu có dung lượng lý thuyết cao gấp gần 10 lần than chì.',
      '[3] Nhờ sự thay đổi vật liệu này, pin thể rắn đạt mật độ năng lượng 400–500 Wh/kg (vượt mốc 500 Wh/kg ở các mẫu tối ưu), cho phép xe điện sạc siêu nhanh trong 10–15 phút để đi quãng đường 800–1.000 km, tuổi thọ vượt 3.000 chu kỳ và vận hành ổn định trong dải nhiệt từ -30°C đến 100°C. Tuy nhiên, pin thể rắn chưa thể thay thế hoàn toàn Li-ion trong ngắn hạn do hai rào cản sản xuất công nghiệp: bề mặt tiếp xúc rắn – rắn dễ phát sinh khe hở vi mô làm tăng điện trở tiếp xúc, và nhóm điện phân sulfide nhạy cảm với độ ẩm không khí sinh khí độc H2S buộc dây chuyền phải đặt trong phòng siêu khô đắt đỏ. Do đó, nhiều hãng triển khai bước đệm là pin bán thể rắn (bổ sung lượng nhỏ gel lấp khe hở) trước khi thương mại hóa đại trà SSB vào cuối thập kỷ.',
      '[4] Song song với bài toán lưu trữ điện hóa, sự bùng nổ của trí tuệ nhân tạo (AI) tạo sinh đang đặt hệ thống điện và tài nguyên nước toàn cầu trước áp lực chưa từng có. Một truy vấn AI tạo sinh tiêu thụ lượng điện năng gấp khoảng 10 lần một lượt tìm kiếm web truyền thống. Các trung tâm dữ liệu siêu quy mô (hyperscale data center) cần vận hành 24/7 với phụ tải ổn định tuyệt đối, khiến các nguồn tái tạo có tính chập chờn như điện mặt trời hay điện gió trên bờ không thể tự gánh vác nếu thiếu hệ thống lưu trữ công suất lớn (BESS) hoặc nguồn điện nền.',
      '[5] Không chỉ tiêu thụ điện, các cụm máy chủ AI còn để lại "dấu chân nước" khổng lồ do cần nước ngọt liên tục cho tháp giải nhiệt bay hơi để giữ nhiệt độ chip GPU ở ngưỡng an toàn. Một trung tâm dữ liệu cỡ lớn có thể tiêu thụ hàng triệu lít nước sạch mỗi ngày, tạo ra cạnh tranh nguồn nước trực tiếp với sinh hoạt đô thị và nông nghiệp tại những vùng khô hạn. Điều này buộc các tập đoàn công nghệ phải chuyển sang hệ thống làm mát bằng chất lỏng khép kín (direct-to-chip liquid cooling) hoặc đặt trung tâm dữ liệu tại vùng khí hậu lạnh ven biển.',
      '[6] Tại Việt Nam, trước nhu cầu phụ tải tăng vọt từ công nghiệp hóa, bán dẫn và trung tâm dữ liệu gắn với cam kết Net Zero 2050, Quy hoạch điện VIII điều chỉnh đã xác lập hai trụ cột chiến lược mới: tái khởi động dự án điện hạt nhân Ninh Thuận làm nguồn điện nền không phát thải carbon và phát triển điện gió ngoài khơi công suất lớn. Sự kết hợp giữa nguồn điện nền ổn định, công nghệ lưu trữ tiên tiến và hạ tầng giải nhiệt tiết kiệm nước là điều kiện tiên quyết để nền kinh tế số tăng trưởng bền vững.',
    ],
    questions: [
      {
        id: 'r1-q1',
        type: 'single_choice',
        label: 'Câu 1 • Nhận diện cơ chế (Single Choice)',
        prompt: 'Theo đoạn [0] và [1], nguyên nhân trực tiếp gây ra hiện tượng đoản mạch nội bộ ở pin Lithium-ion truyền thống sau nhiều chu kỳ sạc – xả là gì?',
        options: [
          'Tinh thể kim loại lithium (sợi nhánh dendrite) mọc xuyên qua màng ngăn polymer chạm vào cực dương.',
          'Chất điện phân rắn gốc sulfide phản ứng với hơi ẩm sinh ra khí H2S.',
          'Hệ thống làm mát bằng nước ngọt bị cạn kiệt trong tháp giải nhiệt.',
          'Cực âm kim loại lithium nguyên chất bị giãn nở nhiệt ở -30°C.',
        ],
        correct: 0,
        evidencePara: 1,
        evidenceSentence: 'Khi sợi nhánh dendrite phát triển dài và đâm xuyên qua màng ngăn polymer để chạm sang cực dương (cathode), hiện tượng đoản mạch nội bộ lập tức xảy ra.',
        explanation: 'Đoạn [1] nêu rõ sợi nhánh dendrite kết tinh trên cực âm than chì đâm xuyên màng ngăn polymer chạm cực dương gây đoản mạch. Các phương án B, C, D thuộc về pin thể rắn hoặc trung tâm dữ liệu AI.',
      },
      {
        id: 'r1-q2',
        type: 'true_false_matrix',
        label: 'Câu 2 • Đúng/Sai All-or-Nothing',
        prompt: 'Dựa vào đoạn [2] và [3], xét tính Đúng/Sai của các nhận định sau về Pin Thể Rắn (SSB):',
        statements: [
          { id: 'a', text: 'Pin thể rắn thay thế dung môi hữu cơ lỏng bằng lớp chất điện phân rắn.', correct: true },
          { id: 'b', text: 'Kim loại lithium nguyên chất có dung lượng lý thuyết cao gấp gần 10 lần than chì.', correct: true },
          { id: 'c', text: 'Pin thể rắn đã thay thế hoàn toàn pin Li-ion trên thị trường nhờ giá thành rẻ hơn.', correct: false },
          { id: 'd', text: 'Pin bán thể rắn bổ sung lượng nhỏ gel để lấp khe hở tiếp xúc rắn – rắn.', correct: true },
        ],
        evidencePara: 3,
        evidenceSentence: 'nhiều hãng triển khai bước đệm là pin bán thể rắn (bổ sung lượng nhỏ gel lấp khe hở) trước khi thương mại hóa đại trà SSB vào cuối thập kỷ.',
        explanation: 'Ý (a), (b), (d) đúng theo đoạn [2] và [3]. Ý (c) sai vì đoạn [3] khẳng định SSB chưa thể thay thế hoàn toàn Li-ion trong ngắn hạn do 2 rào cản sản xuất đắt đỏ.',
      },
      {
        id: 'r1-q3',
        type: 'multi_choice',
        label: 'Câu 3 • Chọn nhiều đáp án',
        prompt: 'Theo đoạn [3], những rào cản công nghiệp nào khiến pin thể rắn (SSB) chưa thể thay thế hoàn toàn pin Li-ion trong ngắn hạn? (Chọn tất cả ý đúng)',
        options: [
          'Khe hở vi mô tại bề mặt tiếp xúc rắn – rắn làm tăng điện trở tiếp xúc.',
          'Chất điện phân sulfide nhạy cảm với độ ẩm không khí, sinh khí độc H2S.',
          'Mật độ năng lượng của pin thể rắn thấp hơn pin Li-ion.',
          'Dây chuyền sản xuất nhóm sulfide phải đặt trong phòng siêu khô chi phí cao.',
        ],
        correct: [0, 1, 3],
        evidencePara: 3,
        evidenceSentence: 'bề mặt tiếp xúc rắn – rắn dễ phát sinh khe hở vi mô làm tăng điện trở tiếp xúc, và nhóm điện phân sulfide nhạy cảm với độ ẩm không khí sinh khí độc H2S buộc dây chuyền phải đặt trong phòng siêu khô đắt đỏ.',
        explanation: 'Đoạn [3] nêu đủ 3 yếu tố ở phương án A, B, D; phương án C sai vì mật độ năng lượng SSB (400–500 Wh/kg) cao hơn hẳn Li-ion (250–300 Wh/kg).',
      },
      {
        id: 'r1-q4',
        type: 'fill_in',
        label: 'Câu 4 • Điền số ngắn (tối đa 2 tiếng)',
        prompt: 'Theo đoạn [4], một truy vấn AI tạo sinh tiêu thụ lượng điện năng gấp khoảng bao nhiêu lần một lượt tìm kiếm web truyền thống? (Chỉ điền số)',
        maxWords: 2,
        accepted: ['10', '10 lần'],
        evidencePara: 4,
        evidenceSentence: 'Một truy vấn AI tạo sinh tiêu thụ lượng điện năng gấp khoảng 10 lần một lượt tìm kiếm web truyền thống.',
        explanation: 'Đoạn [4] nêu trực tiếp con số gấp khoảng 10 lần.',
      },
      {
        id: 'r1-q5',
        type: 'drag_drop',
        label: 'Câu 5 • Kéo thả hoàn thiện cơ chế',
        prompt: 'Hoàn thiện nhận định về thách thức hạ tầng AI dựa trên đoạn [4] và [5]:',
        segments: [
          'Các trung tâm dữ liệu AI đòi hỏi nguồn điện nền ổn định 24/7 thay vì chỉ dựa vào nguồn tái tạo có tính ',
          ', đồng thời tiêu thụ lượng lớn nước ngọt cho tháp giải nhiệt bay hơi làm tăng ',
          ' nên buộc phải chuyển sang giải pháp ',
          '.',
        ],
        wordBank: ['chập chờn', 'dấu chân nước', 'làm mát bằng chất lỏng khép kín', 'đoản mạch nội bộ'],
        correct: ['chập chờn', 'dấu chân nước', 'làm mát bằng chất lỏng khép kín'],
        evidencePara: 5,
        evidenceSentence: 'chuyển sang hệ thống làm mát bằng chất lỏng khép kín (direct-to-chip liquid cooling) hoặc đặt trung tâm dữ liệu tại vùng khí hậu lạnh ven biển.',
        explanation: 'Theo đoạn [4]–[5], năng lượng tái tạo có tính "chập chờn", tháp giải nhiệt tạo "dấu chân nước", giải pháp là "làm mát bằng chất lỏng khép kín".',
      },
      {
        id: 'r1-q6',
        type: 'single_choice',
        label: 'Câu 6 • Suy luận mục đích (Single Choice)',
        prompt: 'Theo đoạn [6], việc Việt Nam tái khởi động dự án điện hạt nhân Ninh Thuận trong Quy hoạch điện VIII điều chỉnh nhằm giải quyết trực tiếp nhu cầu nào?',
        options: [
          'Cung cấp nguồn điện nền ổn định, không phát thải carbon cho bán dẫn và trung tâm dữ liệu.',
          'Thay thế hoàn toàn pin thể rắn trên các phương tiện giao thông cá nhân.',
          'Cung cấp nước ngọt làm mát cho các tháp giải nhiệt tại vùng khô hạn.',
          'Loại bỏ hoàn toàn điện gió ngoài khơi khỏi hệ thống lưới điện quốc gia.',
        ],
        correct: 0,
        evidencePara: 6,
        evidenceSentence: 'tái khởi động dự án điện hạt nhân Ninh Thuận làm nguồn điện nền không phát thải carbon và phát triển điện gió ngoài khơi công suất lớn.',
        explanation: 'Đoạn [6] xác định rõ điện hạt nhân Ninh Thuận đóng vai trò nguồn điện nền không phát thải carbon đáp ứng phụ tải từ bán dẫn, trung tâm dữ liệu và mục tiêu Net Zero 2050.',
      },
      {
        id: 'r1-q7',
        type: 'fill_in',
        label: 'Câu 7 • Điền thuật ngữ (tối đa 3 tiếng)',
        prompt: 'Tên tiếng Anh (viết thường) của hiện tượng tinh thể kim loại sắc nhọn mọc trên cực âm than chì đâm xuyên màng ngăn pin Li-ion được nhắc ở đoạn [1] là gì?',
        maxWords: 3,
        accepted: ['dendrite', 'sợi nhánh dendrite'],
        evidencePara: 1,
        evidenceSentence: 'các ion lithium kết tinh không đều trên bề mặt cực âm (anode) than chì tạo thành những tinh thể kim loại sắc nhọn gọi là sợi nhánh dendrite.',
        explanation: 'Đoạn [1] định danh tinh thể kim loại sắc nhọn đó là "dendrite".',
      },
      {
        id: 'r1-q8',
        type: 'single_choice',
        label: 'Câu 8 • Ý chính toàn bài',
        prompt: 'Thông điệp bao trùm nhất của toàn bộ văn bản trên là gì?',
        options: [
          'Chuyển dịch công nghệ xanh và kinh tế số đòi hỏi đồng bộ đột phá lưu trữ năng lượng (SSB), nguồn điện nền sạch và hạ tầng tiết kiệm nước.',
          'Pin Lithium-ion sẽ bị cấm hoàn toàn vào năm 2027 do hiện tượng thoát nhiệt dây chuyền.',
          'Trí tuệ nhân tạo tiêu thụ ít tài nguyên hơn tìm kiếm truyền thống nhờ GPU thế hệ mới.',
          'Việt Nam chỉ cần phát triển điện mặt trời là đủ cấp điện 24/7 cho các trung tâm dữ liệu.',
        ],
        correct: 0,
        evidencePara: 6,
        evidenceSentence: 'Sự kết hợp giữa nguồn điện nền ổn định, công nghệ lưu trữ tiên tiến và hạ tầng giải nhiệt tiết kiệm nước là điều kiện tiên quyết để nền kinh tế số tăng trưởng bền vững.',
        explanation: 'Câu kết đoạn [6] tóm lược trọn vẹn 3 trụ cột xuyên suốt bài: lưu trữ tiên tiến (SSB), nguồn điện nền ổn định và hạ tầng giải nhiệt tiết kiệm nước.',
      },
    ],
  },
  {
    id: '34-provinces-cbam',
    title: 'Bài 2: Tái cấu trúc 34 Tỉnh/TP, Bộ ba FTZ & Cơ chế Biên giới Carbon CBAM',
    badge: 'Kinh tế – Thể chế • ~880 từ',
    paragraphs: [
      '[0] Năm 2025 đánh dấu đợt tái cấu trúc không gian lãnh thổ và quản trị nhà nước sâu rộng nhất của Việt Nam trong nhiều thập kỷ. Theo Nghị quyết 202/2025/QH15 (vận hành từ 01/7/2025), cả nước tinh gọn từ 63 xuống còn 34 đơn vị hành chính cấp tỉnh, gồm 28 tỉnh và 6 thành phố trực thuộc Trung ương (Hà Nội, TP. Hồ Chí Minh, Hải Phòng, Đà Nẵng, Cần Thơ và Huế). Song song đó, mô hình chính quyền địa phương hai cấp (tỉnh và xã) chính thức kết thúc hoạt động cấp huyện trung gian, chuyển khoảng hai phần ba nhiệm vụ quản lý xuống 3.321 đơn vị cấp xã.',
      '[1] Trên cơ sở 34 tỉnh/thành mới, Nghị quyết 306/NQ-CP phân chia cả nước thành 6 vùng kinh tế – xã hội. Đáng chú ý, việc hợp nhất các tỉnh nội địa Tây Nguyên với các tỉnh duyên hải (như Lâm Đồng mới gồm Đắk Nông, Lâm Đồng, Bình Thuận; hay Gia Lai mới, Đắk Lắk mới, Quảng Ngãi mới) đã giúp vùng Duyên hải Nam Trung Bộ và Tây Nguyên đạt tỉ lệ 100% (6/6) đơn vị giáp biển, xóa bỏ hoàn toàn điểm nghẽn "không có cảng biển" kéo dài nhiều thập kỷ.',
      '[2] Xét toàn quốc, cả nước hiện có 21/34 tỉnh, thành phố giáp biển (chiếm 61,8%) cùng hệ thống 13 đặc khu hải đảo (như Phú Quốc, Côn Đảo, Trường Sa, Hoàng Sa, Cát Hải, Vân Đồn...). Về đóng góp kinh tế, hai vùng động lực là Đồng bằng sông Hồng (chiếm 7,23% diện tích, đóng góp 36,41% tăng trưởng GDP 2025) và Đông Nam Bộ (8,46% diện tích, đóng góp 31,40% tăng trưởng GDP) dù chỉ chiếm tổng cộng 15,69% diện tích nhưng tạo ra tới 67,81% tăng trưởng GDP cả nước.',
      '[3] Để đón dòng vốn FDI thế hệ mới, Việt Nam hình thành bộ ba Khu thương mại tự do (FTZ) gắn cảng nước sâu tại Đà Nẵng (cảng Liên Chiểu), Hải Phòng (cảng Lạch Huyện) và TP. Hồ Chí Minh (cụm Cái Mép Hạ), kết hợp Siêu cảng trung chuyển quốc tế Cần Giờ có khả năng tiếp nhận tàu trọng tải đến 250.000 DWT. Đáng lưu ý về thể chế: Nghị quyết 136/2024/QH15 ban đầu yêu cầu FTZ Đà Nẵng trình Thủ tướng khi điều chỉnh ranh giới, nhưng sau khi Hải Phòng được trao quyền tự chủ trực tiếp cho UBND thành phố theo Nghị quyết 226/2025/QH15, Đà Nẵng đã kiến nghị sửa đổi qua Nghị quyết 259/2025/QH15 để áp dụng cơ chế thông thoáng tương đương.',
      '[4] Tuy nhiên, khi tham gia sâu vào chuỗi cung ứng toàn cầu theo làn sóng "China + 1" với 16 FTA, hàng xuất khẩu Việt Nam đối mặt với hàng rào xanh hóa ngày càng khắt khe, tiêu biểu là Cơ chế Điều chỉnh Biên giới Carbon (CBAM) của Liên minh châu Âu (EU). Bắt đầu từ năm 2026–2027, CBAM áp dụng nghĩa vụ tài chính (mua chứng chỉ carbon) cho 6 nhóm hàng phát thải cao nhập khẩu vào EU gồm sắt thép, nhôm, xi măng, phân bón, điện và hydrogen.',
      '[5] Trong ngắn hạn, 6 nhóm ngành chịu tác động trực tiếp hiện chiếm dưới 5% kim ngạch xuất khẩu của Việt Nam sang EU (trong đó sắt thép và nhôm chịu ảnh hưởng nặng nhất), nhưng EU dự kiến mở rộng CBAM sang nhựa, hóa chất, dệt may và thủy sản trước năm 2030. Một số nước đang phát triển thuộc nhóm BASIC chỉ trích CBAM là "bảo hộ xanh" trá hình, vi phạm nguyên tắc "Trách nhiệm chung nhưng có phân biệt" (CBDR) của Liên Hợp Quốc.',
      '[6] Để chủ động thích ứng và không đánh mất lợi thế cạnh tranh, Việt Nam đã khởi động thí điểm sàn giao dịch tín chỉ carbon trong nước từ tháng 6/2026 và ban hành Kế hoạch hành động quốc gia thực hiện kinh tế tuần hoàn (Quyết định 222/QĐ-TTg). Chuyển đổi từ mô hình tuyến tính "khai thác – sản xuất – thải bỏ" sang kinh tế tuần hoàn, nâng tỷ lệ nội địa hóa và xanh hóa chuỗi cung ứng là chìa khóa để doanh nghiệp Việt Nam vượt qua rào cản CBAM.',
    ],
    questions: [
      {
        id: 'r2-q1',
        type: 'single_choice',
        label: 'Câu 1 • Chi tiết địa kinh tế',
        prompt: 'Theo đoạn [1], kết quả trực tiếp nào xảy ra sau khi hợp nhất các tỉnh nội địa Tây Nguyên với các tỉnh duyên hải theo Nghị quyết 306/NQ-CP?',
        options: [
          '100% (6/6) tỉnh/thành vùng Duyên hải Nam Trung Bộ và Tây Nguyên đều giáp biển.',
          'Tỉ lệ diện tích của Đồng bằng sông Hồng tăng lên 29,93% diện tích cả nước.',
          'Cấp huyện được tăng thêm 2/3 thẩm quyền quản lý hành chính.',
          'Cả nước chỉ còn 6 tỉnh giáp biển thuộc vùng Đông Nam Bộ.',
        ],
        correct: 0,
        evidencePara: 1,
        evidenceSentence: 'đã giúp vùng Duyên hải Nam Trung Bộ và Tây Nguyên đạt tỉ lệ 100% (6/6) đơn vị giáp biển, xóa bỏ hoàn toàn điểm nghẽn "không có cảng biển" kéo dài nhiều thập kỷ.',
        explanation: 'Đoạn [1] nêu rõ 100% (6/6) đơn vị của vùng Duyên hải Nam Trung Bộ và Tây Nguyên đều giáp biển nhờ hợp nhất với các tỉnh duyên hải.',
      },
      {
        id: 'r2-q2',
        type: 'fill_in',
        label: 'Câu 2 • Điền số liệu (tối đa 2 tiếng)',
        prompt: 'Theo đoạn [2], hai vùng động lực Đồng bằng sông Hồng và Đông Nam Bộ đóng góp tổng cộng bao nhiêu phần trăm (%) tăng trưởng GDP cả nước năm 2025? (Nhập số kèm dấu % hoặc chỉ nhập số)',
        maxWords: 2,
        accepted: ['67,81%', '67.81%', '67,81', '67.81'],
        evidencePara: 2,
        evidenceSentence: 'dù chỉ chiếm tổng cộng 15,69% diện tích nhưng tạo ra tới 67,81% tăng trưởng GDP cả nước.',
        explanation: 'Đoạn [2] cung cấp con số chính xác là 67,81% tăng trưởng GDP cả nước.',
      },
      {
        id: 'r2-q3',
        type: 'true_false_matrix',
        label: 'Câu 3 • Đúng/Sai All-or-Nothing',
        prompt: 'Dựa vào đoạn [0] và [3], xét tính Đúng/Sai của các nhận định sau:',
        statements: [
          { id: 'a', text: 'Từ 01/7/2025, cả nước có 34 đơn vị hành chính cấp tỉnh (28 tỉnh và 6 thành phố trực thuộc TW).', correct: true },
          { id: 'b', text: 'Mô hình chính quyền địa phương hai cấp giữ nguyên cấp huyện làm cấp trung gian.', correct: false },
          { id: 'c', text: 'Siêu cảng Cần Giờ có khả năng tiếp nhận tàu trọng tải đến 250.000 DWT.', correct: true },
          { id: 'd', text: 'Nghị quyết 226/2025/QH15 trao quyền tự chủ cho UBND TP. Hải Phòng đối với FTZ Hải Phòng.', correct: true },
        ],
        evidencePara: 0,
        evidenceSentence: 'mô hình chính quyền địa phương hai cấp (tỉnh và xã) chính thức kết thúc hoạt động cấp huyện trung gian, chuyển khoảng hai phần ba nhiệm vụ quản lý xuống 3.321 đơn vị cấp xã.',
        explanation: 'Ý (b) sai vì mô hình 2 cấp chính thức KẾT THÚC hoạt động cấp huyện trung gian. Các ý (a), (c), (d) đều đúng theo đoạn [0] và [3].',
      },
      {
        id: 'r2-q4',
        type: 'multi_choice',
        label: 'Câu 4 • Chọn nhiều đáp án',
        prompt: 'Theo đoạn [4], những nhóm hàng nào sau đây nằm trong danh mục 6 ngành chịu nghĩa vụ tài chính CBAM của EU giai đoạn 2026–2027?',
        options: ['Sắt thép và Nhôm', 'Xi măng và Phân bón', 'Dệt may và Thủy sản', 'Điện và Hydrogen'],
        correct: [0, 1, 3],
        evidencePara: 4,
        evidenceSentence: 'CBAM áp dụng nghĩa vụ tài chính (mua chứng chỉ carbon) cho 6 nhóm hàng phát thải cao nhập khẩu vào EU gồm sắt thép, nhôm, xi măng, phân bón, điện và hydrogen.',
        explanation: '6 ngành đầu tiên là sắt thép, nhôm, xi măng, phân bón, điện và hydrogen (A, B, D). Dệt may và thủy sản chỉ nằm trong kế hoạch dự kiến mở rộng trước năm 2030 (đoạn [5]).',
      },
      {
        id: 'r2-q5',
        type: 'drag_drop',
        label: 'Câu 5 • Kéo thả phản biện chính sách',
        prompt: 'Hoàn thiện nhận định về tranh luận quốc tế quanh CBAM (đoạn [5]–[6]):',
        segments: [
          'Nhóm nước đang phát triển BASIC chỉ trích CBAM là một dạng ',
          ' vi phạm nguyên tắc CBDR, trong khi Việt Nam chủ động thí điểm ',
          ' và triển khai mô hình ',
          ' để nâng cao sức cạnh tranh xanh.',
        ],
        wordBank: ['bảo hộ xanh', 'sàn giao dịch tín chỉ carbon', 'kinh tế tuần hoàn', 'cấp huyện trung gian'],
        correct: ['bảo hộ xanh', 'sàn giao dịch tín chỉ carbon', 'kinh tế tuần hoàn'],
        evidencePara: 5,
        evidenceSentence: 'Một số nước đang phát triển thuộc nhóm BASIC chỉ trích CBAM là "bảo hộ xanh" trá hình, vi phạm nguyên tắc "Trách nhiệm chung nhưng có phân biệt" (CBDR) của Liên Hợp Quốc.',
        explanation: 'Theo đoạn [5] và [6], các cụm từ chính xác lần lượt là "bảo hộ xanh", "sàn giao dịch tín chỉ carbon" và "kinh tế tuần hoàn".',
      },
      {
        id: 'r2-q6',
        type: 'single_choice',
        label: 'Câu 6 • So sánh thể chế FTZ',
        prompt: 'Điểm khác biệt thể chế quan trọng giữa FTZ Hải Phòng (NQ 226) so với quy định ban đầu của FTZ Đà Nẵng (NQ 136) ở đoạn [3] là gì?',
        options: [
          'FTZ Hải Phòng trao quyền tự chủ điều chỉnh ranh giới trực tiếp cho UBND thành phố thay vì phải trình Thủ tướng.',
          'FTZ Hải Phòng không gắn với bất kỳ cảng biển nước sâu nào.',
          'FTZ Đà Nẵng chỉ phục vụ xuất khẩu nông sản sang EU.',
          'FTZ Hải Phòng bị loại khỏi hành lang kinh tế phía Bắc.',
        ],
        correct: 0,
        evidencePara: 3,
        evidenceSentence: 'Nghị quyết 136/2024/QH15 ban đầu yêu cầu FTZ Đà Nẵng trình Thủ tướng khi điều chỉnh ranh giới, nhưng sau khi Hải Phòng được trao quyền tự chủ trực tiếp cho UBND thành phố theo Nghị quyết 226/2025/QH15',
        explanation: 'Đoạn [3] nêu rõ NQ 226 trao quyền tự chủ trực tiếp cho UBND TP. Hải Phòng, tạo tiền lệ để Đà Nẵng kiến nghị sửa đổi qua NQ 259.',
      },
      {
        id: 'r2-q7',
        type: 'fill_in',
        label: 'Câu 7 • Điền số (tối đa 2 tiếng)',
        prompt: 'Theo đoạn [2], tổng số đặc khu hải đảo trên cả nước sau sắp xếp mô hình chính quyền hai cấp là bao nhiêu?',
        maxWords: 2,
        accepted: ['13', '13 đặc khu'],
        evidencePara: 2,
        evidenceSentence: 'cả nước hiện có 21/34 tỉnh, thành phố giáp biển (chiếm 61,8%) cùng hệ thống 13 đặc khu hải đảo',
        explanation: 'Đoạn [2] nêu rõ hệ thống 13 đặc khu hải đảo.',
      },
      {
        id: 'r2-q8',
        type: 'single_choice',
        label: 'Câu 8 • Suy luận tổng hợp',
        prompt: 'Vì sao việc chuyển sang kinh tế tuần hoàn ở đoạn [6] giúp doanh nghiệp Việt Nam ứng phó với CBAM?',
        options: [
          'Giảm cường độ phát thải khí nhà kính trên mỗi đơn vị sản phẩm xuất khẩu sang EU.',
          'Giúp miễn trừ vĩnh viễn mọi loại thuế quan theo 16 FTA.',
          'Chuyển toàn bộ nhà máy thép sang khai thác nguyên liệu thô.',
          'Không cần thực hiện kiểm kê khí nhà kính trong nước.',
        ],
        correct: 0,
        evidencePara: 6,
        evidenceSentence: 'Chuyển đổi từ mô hình tuyến tính "khai thác – sản xuất – thải bỏ" sang kinh tế tuần hoàn, nâng tỷ lệ nội địa hóa và xanh hóa chuỗi cung ứng là chìa khóa để doanh nghiệp Việt Nam vượt qua rào cản CBAM.',
        explanation: 'Kinh tế tuần hoàn giúp tái chế, tiết kiệm nguyên liệu và giảm phát thải carbon trên sản phẩm, trực tiếp giảm chi phí chứng chỉ CBAM.',
      },
    ],
  },
];

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TsaReadingSplitLab() {
  const [passageIdx, setPassageIdx] = useState(0);
  const [mobilePane, setMobilePane] = useState('text'); // 'text' | 'questions'
  const [highlights, setHighlights] = useState([]); // { paraIdx, text, color: 'yellow' | 'red' }
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState(null); // { paraIdx, sentence }

  // 15-min countdown using absolute endTimestamp
  const [endTimestamp, setEndTimestamp] = useState(() => Date.now() + 15 * 60 * 1000);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  const paraRefs = useRef({});
  const passage = PASSAGES[passageIdx] || PASSAGES[0];

  useEffect(() => {
    if (submitted) return undefined;
    const t = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        setSubmitted(true);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [endTimestamp, submitted]);

  const switchPassage = (idx) => {
    setPassageIdx(idx);
    setHighlights([]);
    setAnswers({});
    setSubmitted(false);
    setActiveEvidence(null);
    setEndTimestamp(Date.now() + 15 * 60 * 1000);
    setSecondsLeft(15 * 60);
  };

  const applyHighlight = (color) => {
    const sel = window.getSelection();
    const selectedText = sel ? sel.toString().trim() : '';
    if (!selectedText || selectedText.length < 2) return;
    const pIdx = passage.paragraphs.findIndex((p) => p.includes(selectedText));
    if (pIdx === -1) return;
    setHighlights((prev) => [...prev, { paraIdx: pIdx, text: selectedText, color }]);
    sel.removeAllRanges();
  };

  const jumpToEvidence = (paraIdx, sentence) => {
    setMobilePane('text');
    setActiveEvidence({ paraIdx, sentence });
    setTimeout(() => {
      const el = paraRefs.current[paraIdx];
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const renderParagraphText = (paraText, pIdx) => {
    const ev = activeEvidence?.paraIdx === pIdx ? activeEvidence.sentence : null;
    const paraHighlights = highlights.filter((h) => h.paraIdx === pIdx);

    // Simple token split for evidence flash first, then user highlights
    if (ev && paraText.includes(ev)) {
      const idx = paraText.indexOf(ev);
      return (
        <>
          {paraText.slice(0, idx)}
          <mark className="px-1 py-0.5 rounded bg-emerald-400/35 text-emerald-950 dark:text-emerald-100 ring-2 ring-emerald-500 animate-pulse">
            {ev}
          </mark>
          {paraText.slice(idx + ev.length)}
        </>
      );
    }

    if (paraHighlights.length > 0) {
      const latest = paraHighlights[paraHighlights.length - 1];
      const idx = paraText.indexOf(latest.text);
      if (idx !== -1) {
        const cls =
          latest.color === 'yellow'
            ? 'bg-amber-300/45 dark:bg-amber-400/30 text-inherit rounded px-0.5'
            : 'bg-rose-400/35 dark:bg-rose-500/30 text-inherit rounded px-0.5';
        return (
          <>
            {paraText.slice(0, idx)}
            <mark className={cls}>{latest.text}</mark>
            {paraText.slice(idx + latest.text.length)}
          </>
        );
      }
    }
    return paraText;
  };

  const answeredCount = passage.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;
  const correctCount = passage.questions.filter((q) => isQuestionCorrect(q, answers[q.id])).length;

  return (
    <div className="space-y-4">
      {/* Thử thách nhanh 30s */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
        <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Thử thách nhanh 30s:</strong> Bôi đen 1 câu chốt ở cột trái, bấm <strong>Tô Vàng</strong> (Ý chính) hoặc <strong>Tô Đỏ</strong> (Từ khóa bẫy), sau khi nộp bài bấm <strong>Soi dẫn chứng</strong> để cột trái tự cuộn và phát sáng câu gốc!
        </div>
      </div>

      {/* Top Bar: Passage Selector + Timer */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        <div className="flex flex-wrap gap-2">
          {PASSAGES.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPassage(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                idx === passageIdx
                  ? 'bg-[#8B5CF6] text-white border-transparent'
                  : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-[#8B949E]'
              }`}
            >
              Bài đọc {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 font-mono text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {formatTimer(secondsLeft)}
          </span>
          <span className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/[0.08]">
            {answeredCount}/{passage.questions.length} câu
          </span>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex lg:hidden p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14]">
        <button
          type="button"
          onClick={() => setMobilePane('text')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'text' ? 'bg-[#8B5CF6] text-white' : 'text-zinc-500'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Văn bản
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('questions')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            mobilePane === 'questions' ? 'bg-[#8B5CF6] text-white' : 'text-zinc-500'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" /> Câu hỏi ({passage.questions.length})
        </button>
      </div>

      {/* CBT Split-Screen: 55% Left / 45% Right */}
      <div className="grid lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Passage + Highlighter */}
        <div
          className={`lg:col-span-7 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] flex flex-col lg:h-[600px] ${
            mobilePane === 'text' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-3.5 border-b border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono font-bold text-cyan-500 uppercase">
                {passage.badge}
              </div>
              <h3 className="text-sm font-extrabold">{passage.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyHighlight('yellow')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[11px] font-bold cursor-pointer"
              >
                <Highlighter className="w-3 h-3" /> Vàng: Ý chính
              </button>
              <button
                type="button"
                onClick={() => applyHighlight('red')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-[11px] font-bold cursor-pointer"
              >
                <Highlighter className="w-3 h-3" /> Đỏ: Bẫy
              </button>
              {highlights.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHighlights([])}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-zinc-200 dark:border-white/10 text-[11px] cursor-pointer"
                >
                  <Eraser className="w-3 h-3" /> Xóa
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm leading-7 text-zinc-800 dark:text-[#E6EDF3]">
            {passage.paragraphs.map((pText, pIdx) => (
              <p
                key={pIdx}
                ref={(el) => {
                  paraRefs.current[pIdx] = el;
                }}
                className={`rounded-lg p-2 transition ${
                  activeEvidence?.paraIdx === pIdx ? 'bg-emerald-500/5 border border-emerald-500/30' : ''
                }`}
              >
                {renderParagraphText(pText, pIdx)}
              </p>
            ))}
          </div>
        </div>

        {/* Right Column: 5-Format Questions */}
        <div
          className={`lg:col-span-5 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#121620] flex flex-col lg:h-[600px] ${
            mobilePane === 'questions' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="p-3.5 border-b border-zinc-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-violet-500">
              Bộ 8 Câu Đủ 5 Định Dạng TSA
            </span>
            {!submitted ? (
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="px-3.5 py-1.5 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer"
              >
                Nộp bài
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-emerald-500">
                  {correctCount}/{passage.questions.length} đúng
                </span>
                <button
                  type="button"
                  onClick={() => switchPassage(passageIdx)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-white/10 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Làm lại
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {passage.questions.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0E14] space-y-3"
              >
                <QuestionRenderer
                  question={q}
                  value={answers[q.id]}
                  onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                  showSolution={submitted}
                />

                {submitted && (
                  <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đoạn [{q.evidencePara}]
                    </span>
                    <button
                      type="button"
                      onClick={() => jumpToEvidence(q.evidencePara, q.evidenceSentence)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                    >
                      <SearchCheck className="w-3.5 h-3.5" />
                      Soi dẫn chứng
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
