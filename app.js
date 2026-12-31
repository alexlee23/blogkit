(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>(Number(n)||0).toLocaleString('ko-KR')+'원';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)};
const LS='blogkit-v1';

/* ---------------- 업종별 기본 틀 ---------------- */
const TRADES={
 bath:{label:'욕실 리모델링·타일',short:'욕실',job:'욕실 리모델링',
  worries:['욕실이 오래돼서 전체적으로 바꾸고 싶어요.','타일 줄눈이 깨지고 곰팡이가 자꾸 생겨요.','아랫집에 물이 샐까 봐 걱정돼요.','좁은 욕실을 넓어 보이게 바꿀 수 있을까요?'],
  info:['욕실 리모델링에서 방수가 가장 중요한 이유','욕실은 매일 물을 쓰는 공간이라, 타일과 용품이 아무리 좋아도 방수가 제대로 되지 않으면 몇 년 안에 누수 문제가 생길 수 있습니다. 방수층은 완성되면 타일 아래로 가려져 다시 볼 수 없기 때문에, 모서리와 배관 주변처럼 약한 곳부터 꼼꼼하게 시공하고 충분히 말린 뒤 다음 공정으로 넘어가는 것이 중요합니다.'],
  steps:[['철거','기존 타일과 도기, 욕실 용품을 순서대로 철거했습니다. 무리하게 철거하면 주변 벽체나 배관이 손상될 수 있어 상태를 확인하며 작업했습니다.'],['배관 점검','철거 후 드러난 급수·배수 배관 상태를 확인하고 필요한 부분을 손봤습니다.'],['방수','모서리와 배관 주변을 먼저 보강한 뒤 바닥과 벽 아래쪽 전체에 방수층을 만들었습니다.'],['바닥 물매 작업','물이 배수구 쪽으로 잘 흐르도록 바닥 기울기(물매)를 잡았습니다.'],['벽·바닥 타일 시공','수평과 수직을 맞추고 평탄 클립으로 타일 사이 높이 차이를 줄여 가며 시공했습니다.'],['천장·조명','욕실용 천장재와 조명, 환풍기를 설치했습니다.'],['줄눈 마감','타일 사이 이물질을 깨끗이 제거한 뒤 줄눈을 채워 마감했습니다.'],['도기·욕실 용품 설치','양변기, 세면대, 수납장, 샤워기 등 욕실 용품을 설치했습니다.'],['누수 확인·청소','물을 흘려 배수와 누수를 확인하고 청소로 마무리했습니다.']],
  tips:'샤워 후에는 환풍기를 20~30분 돌리고 문을 열어 습기를 빼 주세요.\n줄눈이 깨지거나 검게 변한 곳이 보이면 넓어지기 전에 점검받는 것이 좋습니다.\n배수구 머리카락은 자주 치워 주시면 냄새와 역류를 줄일 수 있습니다.',
  faq:[['욕실 리모델링 공사 기간은 얼마나 걸리나요?','보통 2~4일 정도 걸리며, 철거 범위와 방수 양생 시간, 현장 구조에 따라 달라집니다.'],['덧방 시공과 올철거는 어떻게 다른가요?','덧방은 기존 타일 위에 새 타일을 붙이는 방식이고, 올철거는 기존 타일과 방수층까지 걷어 내고 새로 시공하는 방식입니다. 기존 타일이 들떴거나 누수가 의심되면 올철거를 권해 드립니다.'],['공사 중에 욕실을 쓸 수 있나요?','공사 기간에는 해당 욕실을 쓰기 어렵습니다. 욕실이 하나라면 일정을 미리 상의해 주세요.']],
  tags:['욕실리모델링','욕실인테리어','화장실리모델링','욕실타일','욕실방수']},
 leak:{label:'누수탐지·배관',short:'누수',job:'누수탐지',
  worries:['아랫집 천장에 물이 샌다는 연락을 받았어요.','물을 안 쓰는데도 수도 계량기가 돌아가요.','벽지가 젖고 곰팡이가 생겨요.','수도 요금이 갑자기 많이 나왔어요.'],
  info:['누수 탐지는 어떻게 하나요?','누수는 눈에 보이는 자리와 실제로 새는 자리가 다른 경우가 많습니다. 그래서 먼저 계량기로 누수 여부를 확인하고, 배관을 구간별로 나눠 압력(가압) 검사를 한 뒤, 청음 장비나 열화상 카메라로 정확한 위치를 찾습니다. 위치를 정확히 찾으면 바닥이나 벽을 크게 뜯지 않고 필요한 곳만 열어 수리할 수 있습니다.'],
  steps:[['계량기 확인','물 사용을 모두 멈춘 상태에서 계량기 움직임을 확인했습니다.'],['구간별 압력 검사','배관을 구간별로 나눠 압력 검사를 하며 새는 구간을 좁혀 나갔습니다.'],['청음·열화상 탐지','청음 장비와 열화상 카메라로 정확한 누수 위치를 찾았습니다.'],['누수 지점 개방','찾은 위치만 최소한으로 열어 배관 상태를 확인했습니다.'],['배관 교체·수리','손상된 배관과 부속을 새것으로 교체했습니다.'],['재검사','수리 후 다시 압력 검사를 해서 더 이상 새지 않는 것을 확인했습니다.'],['복구 마감','열었던 자리를 메우고 깔끔하게 마감했습니다.']],
  tips:'외출할 때 모든 수도꼭지를 잠근 뒤 계량기 별표가 돌아가는지 한 번씩 확인해 보세요.\n천장이나 벽에 얼룩이 생기면 작을 때 바로 점검받는 것이 피해를 줄이는 방법입니다.\n겨울에는 계량기함과 노출 배관 보온에 신경 써 주세요.',
  faq:[['누수 탐지는 얼마나 걸리나요?','현장 상황에 따라 다르지만 보통 1~3시간 정도 걸리고, 수리까지 당일에 끝나는 경우가 많습니다.'],['아랫집 누수 피해는 보험으로 처리되나요?','가입하신 보험(일상생활배상책임 등) 조건에 따라 다르므로 보험사에 먼저 확인해 보세요. 필요한 시공 사진과 내역은 챙겨 드립니다.'],['바닥을 많이 뜯어야 하나요?','정확한 위치를 찾은 뒤 필요한 부분만 최소한으로 열어 수리합니다.']],
  tags:['누수탐지','누수','배관누수','아랫집누수','누수공사']},
 drain:{label:'하수구·막힘',short:'하수구',job:'하수구 막힘',
  worries:['싱크대 물이 안 내려가요.','변기가 자주 막혀요.','하수구에서 냄새가 올라와요.','뚫어뻥을 써도 그대로예요.'],
  info:['하수구 막힘, 원인부터 봐야 하는 이유','막힌 하수구를 무작정 뚫기만 하면 배관 벽에 남은 기름때나 이물질 때문에 금방 다시 막히기 쉽습니다. 내시경 카메라로 막힌 위치와 원인을 먼저 확인하고, 그에 맞는 장비로 뚫은 뒤 세척까지 해야 오래갑니다.'],
  steps:[['내시경 확인','배관 내시경으로 막힌 위치와 원인을 확인했습니다.'],['트랩 분리','배수 트랩을 분리해 가까운 곳의 이물질을 먼저 제거했습니다.'],['관통 작업','스프링 관통기로 막힌 부분을 뚫었습니다.'],['고압 세척','고압 세척기로 배관 안쪽에 남은 기름때와 찌꺼기를 씻어 냈습니다.'],['재확인·통수 테스트','다시 내시경으로 확인하고 물을 흘려 시원하게 빠지는지 점검했습니다.']],
  tips:'기름은 키친타월로 닦아서 버리고, 하수구로 흘려보내지 마세요.\n한 달에 한 번 뜨거운 물을 천천히 흘려 주시면 기름때가 덜 쌓입니다.\n음식물 찌꺼기와 머리카락은 거름망으로 걸러 주세요.',
  faq:[['하수구 뚫는 데 얼마나 걸리나요?','보통 1~2시간 정도 걸리며, 막힌 위치와 배관 상태에 따라 달라집니다.'],['고압 세척은 꼭 해야 하나요?','배관 안쪽에 기름때가 많이 붙어 있으면 뚫기만 해서는 다시 막히기 쉬워 세척을 권해 드립니다.'],['밤이나 주말에도 오시나요?','업체 일정에 따라 다르니 전화로 먼저 확인해 주세요.']],
  tags:['하수구막힘','싱크대막힘','변기막힘','하수구뚫음','배관세척']},
 paper:{label:'도배·장판',short:'도배',job:'도배 장판',
  worries:['이사 전에 도배와 장판을 새로 하고 싶어요.','벽지에 곰팡이가 생겼어요.','장판이 들뜨고 색이 바랬어요.','짧은 일정 안에 끝낼 수 있을까요?'],
  info:['곰팡이 벽, 그냥 덮으면 안 되는 이유','곰팡이가 핀 벽 위에 새 벽지를 바로 붙이면 몇 달 안에 다시 올라옵니다. 기존 벽지를 걷어 내고 곰팡이를 제거한 뒤 충분히 말리고 방습 처리를 해야 오래 깨끗하게 쓸 수 있습니다.'],
  steps:[['기존 벽지 제거','기존 벽지를 걷어 내고 벽면 상태를 확인했습니다.'],['곰팡이 제거·방습','곰팡이가 있던 곳은 제거제로 닦고 말린 뒤 방습 처리를 했습니다.'],['퍼티·초배','벽면 굴곡과 이음새를 메우고 초배지를 붙였습니다.'],['정배(벽지 시공)','무늬와 이음새를 맞춰 가며 새 벽지를 붙였습니다.'],['장판 철거·바닥 정리','기존 장판을 걷어 내고 바닥 이물질을 치웠습니다.'],['장판 시공','새 장판을 깔고 걸레받이 쪽이 들뜨지 않게 마감했습니다.']],
  tips:'창가 벽은 겨울에 결로가 생기기 쉬우니 하루 두 번 10분씩 환기해 주세요.\n가구는 벽에서 조금 띄워 두면 곰팡이를 줄일 수 있습니다.\n장판 위에 무거운 가구를 둘 때는 패드를 받쳐 주세요.',
  faq:[['도배 장판은 며칠 걸리나요?','30평대 아파트 기준 보통 1~2일 정도 걸리며, 곰팡이 처리 여부에 따라 달라집니다.'],['실크벽지와 합지벽지는 어떻게 다른가요?','실크벽지는 오염에 강하고 닦아 쓰기 좋고, 합지벽지는 비용이 적게 들고 통기성이 좋습니다.'],['가구가 있어도 시공이 되나요?','가능하지만 가구를 옮기는 시간이 더 걸리므로 미리 말씀해 주세요.']],
  tags:['도배','장판','도배장판','벽지시공','장판교체']},
 interior:{label:'인테리어·리모델링',short:'인테리어',job:'아파트 인테리어',
  worries:['구축 아파트를 새집처럼 바꾸고 싶어요.','예산 안에서 어디까지 할 수 있을까요?','공사 기간이 얼마나 걸릴지 걱정돼요.','이웃 민원이 생길까 봐 신경 쓰여요.'],
  info:['인테리어 공사 순서를 알면 비용이 보입니다','인테리어는 보통 철거 → 설비 → 전기 → 목공 → 타일 → 도장·필름 → 도배·바닥 → 가구 → 마감 순서로 진행됩니다. 앞 공정이 늦어지면 뒤 공정이 모두 밀리기 때문에, 처음에 범위와 순서를 정확히 정해 두는 것이 비용과 일정을 지키는 방법입니다.'],
  steps:[['철거','기존 마감재와 가구를 철거했습니다.'],['설비','급수·배수 배관 위치를 새 구조에 맞게 정리했습니다.'],['전기','콘센트·스위치·조명 배선을 새 배치에 맞게 바꿨습니다.'],['목공','천장, 벽체, 문틀 등 목공 작업을 진행했습니다.'],['타일','욕실·주방·현관 타일을 시공했습니다.'],['도장·필름','문과 몰딩에 도장 또는 필름 작업을 했습니다.'],['도배·바닥','벽지와 바닥재를 시공했습니다.'],['가구·조명 설치','주방·붙박이 가구와 조명을 설치했습니다.'],['마감 청소','공사 후 청소로 마무리했습니다.']],
  tips:'공사 후 한두 달은 자주 환기해 새집 냄새를 빼 주세요.\n실리콘 마감 부분은 처음 하루 이틀 물이 닿지 않게 해 주세요.\n하자가 보이면 사진을 찍어 두고 바로 연락 주세요.',
  faq:[['30평대 아파트 인테리어는 얼마나 걸리나요?','범위에 따라 다르지만 전체 공사는 보통 3~5주 정도 걸립니다.'],['살면서 공사가 가능한가요?','부분 공사는 가능하지만 전체 공사는 먼지와 소음 때문에 비어 있을 때 하는 것을 권합니다.'],['관리사무소 신고는 누가 하나요?','공사 신고와 이웃 동의서는 일정에 맞춰 함께 챙겨 드립니다.']],
  tags:['인테리어','아파트인테리어','리모델링','구축아파트인테리어','집수리']},
 water:{label:'방수(옥상·외벽)',short:'방수',job:'옥상 방수',
  worries:['비만 오면 천장에 물이 새요.','옥상 바닥이 갈라지고 들떴어요.','외벽 틈으로 물이 들어오는 것 같아요.','방수 공사를 한 지 오래됐어요.'],
  info:['방수 공사는 바탕 정리가 절반입니다','방수제를 아무리 좋은 것으로 써도 바탕면에 먼지, 들뜬 층, 갈라진 틈이 남아 있으면 금방 떨어집니다. 기존 층을 정리하고 크랙을 보수한 뒤 프라이머를 발라 방수층이 단단히 붙게 하는 것이 오래가는 방수의 기본입니다.'],
  steps:[['바탕 정리','들뜬 기존 방수층과 이물질을 제거하고 표면을 정리했습니다.'],['크랙 보수','갈라진 틈과 배수구 주변을 보수했습니다.'],['프라이머','방수층이 잘 붙도록 프라이머를 발랐습니다.'],['중도 방수층','방수제를 정해진 두께로 여러 번 나눠 발랐습니다.'],['상도 마감','자외선에 강한 상도로 마감했습니다.'],['담수·배수 확인','물을 흘려 배수와 누수 여부를 확인했습니다.']],
  tips:'옥상 배수구는 낙엽이나 이물질로 막히지 않게 자주 치워 주세요.\n방수층 위에 무거운 물건을 끌거나 날카로운 것을 두지 마세요.\n몇 년에 한 번은 상도 상태를 점검받는 것이 좋습니다.',
  faq:[['옥상 방수는 며칠 걸리나요?','면적과 날씨에 따라 다르지만 보통 2~4일 정도 걸리며, 비 오는 날은 작업할 수 없습니다.'],['우레탄 방수와 시트 방수는 어떻게 다른가요?','우레탄은 바르는 방식이라 모양이 복잡한 곳에 좋고, 시트는 두께가 일정해 넓고 평평한 곳에 좋습니다.'],['겨울에도 방수 공사가 되나요?','기온이 너무 낮으면 양생이 어려워 날씨를 보고 일정을 잡습니다.']],
  tags:['옥상방수','방수공사','우레탄방수','외벽방수','누수방수']},
 aircon:{label:'에어컨 설치·청소',short:'에어컨',job:'에어컨 청소',
  worries:['에어컨에서 쉰내가 나요.','바람이 약해졌어요.','설치하고 한 번도 청소를 안 했어요.','에어컨 이전 설치를 해야 해요.'],
  info:['에어컨 냄새는 필터가 아니라 안쪽에서 납니다','필터만 씻어서는 냄새가 잘 빠지지 않습니다. 냄새의 원인은 대부분 열교환기와 송풍팬에 붙은 곰팡이와 먼지라서, 분해해서 안쪽까지 세척해야 해결됩니다.'],
  steps:[['분해','패널, 필터, 드레인 팬, 송풍팬을 차례로 분리했습니다.'],['오염 확인','열교환기와 송풍팬의 곰팡이·먼지 상태를 확인했습니다.'],['고압 세척','세척 커버를 씌우고 전용 세정제와 고압 세척기로 씻어 냈습니다.'],['부품 세척·건조','분리한 부품을 따로 세척하고 물기를 말렸습니다.'],['조립·시운전','다시 조립하고 배수와 소음, 냉방을 확인했습니다.']],
  tips:'에어컨을 끄기 전에 송풍 모드로 20~30분 돌려 안쪽 물기를 말려 주세요.\n필터는 2주에 한 번 정도 먼지를 털어 주세요.\n오래 켜는 곳은 1~2년에 한 번 분해 청소를 권합니다.',
  faq:[['에어컨 분해 청소는 얼마나 걸리나요?','벽걸이는 1시간 안팎, 스탠드·시스템에어컨은 1~2시간 정도 걸립니다.'],['청소 후 바로 써도 되나요?','시운전까지 마치고 나면 바로 쓰셔도 됩니다.'],['얼마나 자주 청소해야 하나요?','가정은 1~2년, 사무실이나 매장은 1년에 한 번을 권합니다.']],
  tags:['에어컨청소','에어컨분해청소','시스템에어컨청소','에어컨냄새','에어컨설치']},
 elec:{label:'전기·조명',short:'전기',job:'전기 공사',
  worries:['차단기가 자꾸 내려가요.','콘센트가 부족해서 늘리고 싶어요.','조명을 LED로 바꾸고 싶어요.','전기에서 타는 냄새가 났어요.'],
  info:['차단기가 자꾸 떨어진다면 꼭 점검하세요','차단기는 과부하나 누전이 생기면 화재를 막기 위해 내려갑니다. 자꾸 떨어진다면 단순히 다시 올리기보다 어느 회로에서 문제가 생기는지 절연 상태를 측정해 원인을 찾아야 안전합니다.'],
  steps:[['차단기·회로 확인','분전반 차단기와 회로 상태를 확인했습니다.'],['원인 점검','절연 저항을 측정해 문제 회로를 찾았습니다.'],['배선 교체·증설','노후 배선을 교체하고 필요한 곳에 콘센트를 늘렸습니다.'],['기구 설치','조명과 스위치, 콘센트 기구를 설치했습니다.'],['작동·안전 확인','점등과 작동, 누전 여부를 다시 확인했습니다.']],
  tips:'멀티탭에 전열기구를 여러 개 꽂지 마세요.\n콘센트 주변이 뜨겁거나 타는 냄새가 나면 바로 사용을 멈추고 점검받으세요.\n누전차단기 시험 버튼을 한 달에 한 번 눌러 확인해 주세요.',
  faq:[['전기 공사 중에 정전이 되나요?','작업하는 회로는 잠시 전기를 끊고, 나머지는 최대한 쓸 수 있게 진행합니다.'],['LED 교체는 얼마나 걸리나요?','개수와 천장 상태에 따라 다르지만 보통 반나절 안에 끝납니다.'],['누전은 어떻게 찾나요?','회로별로 절연 저항을 측정해 문제 구간을 찾습니다.']],
  tags:['전기공사','조명교체','LED교체','누전','콘센트증설']},
 grout:{label:'줄눈·탄성코트',short:'줄눈',job:'줄눈 시공',
  worries:['줄눈이 까맣게 변해서 지워지지 않아요.','욕실을 새것처럼 보이게 하고 싶어요.','베란다 벽에 곰팡이가 자꾸 생겨요.','입주 전에 미리 해 두고 싶어요.'],
  info:['줄눈 시공, 기존 줄눈을 파내는 것부터 시작합니다','기존 줄눈 위에 덧바르면 금방 들뜨고 갈라집니다. 기존 줄눈을 일정한 깊이로 파내고 먼지를 완전히 없앤 뒤 시공해야 오래 깨끗하게 유지됩니다.'],
  steps:[['기존 줄눈 제거','기존 줄눈을 일정한 깊이로 파냈습니다.'],['청소','타일 사이 먼지와 이물질을 깨끗이 제거했습니다.'],['줄눈 시공','줄눈재를 채우고 표면을 고르게 정리했습니다.'],['양생·마무리','정해진 시간 동안 굳히고 주변을 정리했습니다.']],
  tips:'시공 후 정해진 시간(보통 하루 이상) 동안은 물이 닿지 않게 해 주세요.\n락스 같은 강한 세제는 줄눈 색을 변하게 할 수 있어요.\n샤워 후 물기를 밀대로 밀어 주면 오래 깨끗합니다.',
  faq:[['줄눈 시공 후 언제부터 물을 써도 되나요?','제품에 따라 다르지만 보통 하루 정도 지난 뒤부터 쓰시면 됩니다.'],['케라폭시와 폴리우레아는 어떻게 다른가요?','케라폭시는 단단하고 오래가며, 폴리우레아는 빨리 굳고 색이 다양합니다.'],['입주 청소 전에 해야 하나요?','줄눈 시공 후 청소하는 순서가 좋습니다.']],
  tags:['줄눈시공','욕실줄눈','탄성코트','케라폭시','입주줄눈']},
 clean:{label:'청소(입주·이사)',short:'청소',job:'입주 청소',
  worries:['새 아파트 입주 전에 청소가 필요해요.','이사 나가기 전에 깨끗하게 하고 싶어요.','공사 먼지가 너무 많아요.','곰팡이와 물때가 심해요.'],
  info:['입주 청소, 눈에 안 보이는 곳이 핵심입니다','새집이라도 창틀, 수납장 안, 환풍기, 배수구 같은 곳에는 공사 먼지와 잔여물이 남아 있습니다. 위에서 아래로, 안쪽에서 바깥쪽으로 순서를 정해 청소해야 먼지가 다시 앉지 않습니다.'],
  steps:[['현장 점검','오염 상태와 청소 범위를 확인했습니다.'],['천장·벽·창틀','위에서부터 먼지를 털고 창틀과 레일을 청소했습니다.'],['주방','싱크대, 수납장 안, 후드를 닦았습니다.'],['욕실','물때와 곰팡이를 제거하고 배수구까지 청소했습니다.'],['바닥·마무리','바닥을 닦고 최종 점검을 했습니다.']],
  tips:'입주 후 첫 몇 주는 자주 환기해 주세요.\n배수구 거름망은 주기적으로 비워 주세요.\n욕실은 사용 후 물기를 닦으면 물때가 덜 생깁니다.',
  faq:[['입주 청소는 몇 시간 걸리나요?','30평대 기준 보통 하루 정도 걸립니다.'],['몇 명이 오나요?','평형과 오염 정도에 따라 인원을 정해 방문합니다.'],['약품은 안전한가요?','생활 공간에 쓰는 세제를 사용하고 마무리로 헹굼 청소를 합니다.']],
  tags:['입주청소','이사청소','청소업체','새집청소','준공청소']},
 window:{label:'샷시·창호',short:'샷시',job:'샷시 교체',
  worries:['겨울에 창가가 너무 추워요.','창문에 결로가 심해요.','샷시가 오래돼서 잘 안 열려요.','외부 소음이 많이 들어와요.'],
  info:['샷시 교체로 난방비가 달라지는 이유','오래된 샷시는 유리와 틀 사이, 틀과 벽 사이 틈으로 바람과 열이 빠져나갑니다. 단열 성능이 좋은 유리와 틀로 바꾸고 틈새를 제대로 마감하면 결로와 외풍이 크게 줄어듭니다.'],
  steps:[['실측','창 크기와 벽 상태를 정확히 측정했습니다.'],['기존 샷시 철거','기존 창틀과 유리를 철거했습니다.'],['새 창틀 설치','수평·수직을 맞춰 새 창틀을 고정했습니다.'],['유리·문짝 설치','유리와 창짝을 끼우고 열림 상태를 조정했습니다.'],['틈새 마감','우레탄 폼과 실리콘으로 틈새를 막아 마감했습니다.']],
  tips:'레일에 쌓인 먼지는 자주 치워 주세요.\n실리콘이 갈라지면 바로 보수해 주세요.\n겨울에는 아침저녁으로 잠깐씩 환기하면 결로가 줄어듭니다.',
  faq:[['샷시 교체는 며칠 걸리나요?','아파트 한 세대 기준 보통 1~2일 정도 걸립니다.'],['살면서 교체할 수 있나요?','가능합니다. 가구 보양을 하고 진행합니다.'],['어떤 유리가 좋은가요?','로이 유리처럼 단열 성능이 좋은 유리를 권해 드립니다.']],
  tags:['샷시교체','창호교체','샷시','이중창','결로']},
 etc:{label:'기타 시공',short:'시공',job:'',
  worries:['오래돼서 고장이 났어요.','어디에 맡겨야 할지 몰랐어요.','빨리 해결하고 싶어요.','비용이 얼마나 들지 궁금해요.'],
  info:['시공 전에 원인을 먼저 확인합니다','같은 증상이라도 원인은 현장마다 다릅니다. 눈에 보이는 문제만 고치기보다 원인을 먼저 확인하고 작업해야 같은 문제가 다시 생기지 않습니다.'],
  steps:[['현장 확인','문제 부위와 원인을 확인했습니다.'],['작업 준비','주변을 보양하고 작업을 준비했습니다.'],['본 작업','필요한 작업을 진행했습니다.'],['마무리·확인','작업 결과를 확인하고 주변을 정리했습니다.']],
  tips:'문제가 작을 때 점검받는 것이 비용을 줄이는 방법입니다.\n시공 후 이상이 보이면 사진을 찍어 두고 연락 주세요.',
  faq:[['작업 시간은 얼마나 걸리나요?','현장 상황에 따라 다르니 전화로 먼저 상담해 주세요.'],['견적은 어떻게 받나요?','사진을 보내 주시거나 방문 후 정확한 견적을 드립니다.'],['주말에도 작업하나요?','일정에 따라 가능하니 미리 문의해 주세요.']],
  tags:['시공','집수리','수리','시공후기','현장시공']}
};

/* ---------------- 상태 ---------------- */
const F=['biz','phone','spec','bizArea','bizAddr','city','dong','bname','btype','job','size','days','cost','worry','cause','mat','result','voice','tips','siteAddr'];
const BIZ=['biz','phone','spec','bizArea','bizAddr'];
let st={trade:'bath',steps:[],useFaq:true,mapw:'biz',siteAuto:true,month:{},seed:1};
let photos=[]; // {url,name,stage,cap}
let out=null;

function save(){try{const o={...st};F.forEach(k=>o[k]=$('#'+k).value);localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
function load(){try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(!o)return false;F.forEach(k=>{if(o[k]!=null)$('#'+k).value=o[k]});st={...st,...o};return true}catch(e){return false}}

/* ---------------- 업종·공정 UI ---------------- */
function renderTrades(){$('#trades').innerHTML=Object.entries(TRADES).map(([k,t])=>`<button type="button" data-tr="${k}" class="${k===st.trade?'on':''}">${esc(t.label)}</button>`).join('')}
function setTrade(k,fill){
  st.trade=k;const t=TRADES[k];renderTrades();
  st.steps=t.steps.map(([n,d])=>({on:true,name:n,memo:'',def:d}));
  if(fill){$('#tips').value=t.tips;if(!$('#job').value||Object.values(TRADES).some(x=>x.job===$('#job').value))$('#job').value=t.job}
  renderSteps();renderPhotos();save();
}
function renderSteps(){
  $('#steps').innerHTML=st.steps.map((s,i)=>`<div class="st"><div class="hd"><input type="checkbox" data-son="${i}" ${s.on?'checked':''} aria-label="${esc(s.name)} 넣기"><input class="nm" data-sname="${i}" value="${esc(s.name)}" aria-label="공정 이름"><button class="sm" data-sup="${i}" aria-label="위로">↑</button><button class="sm" data-sdel="${i}" aria-label="빼기">×</button></div><textarea rows="1" data-smemo="${i}" placeholder="이 공정에서 한 일 (비우면 기본 문장: ${esc(s.def||'')})">${esc(s.memo)}</textarea></div>`).join('');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tr]');if(b){setTrade(b.dataset.tr,true);toast(TRADES[b.dataset.tr].label+' 틀로 바꿨어요');return}
  const u=e.target.closest('[data-sup]');if(u){const i=+u.dataset.sup;if(i>0){[st.steps[i-1],st.steps[i]]=[st.steps[i],st.steps[i-1]];renderSteps();renderPhotos();save()}return}
  const d=e.target.closest('[data-sdel]');if(d){st.steps.splice(+d.dataset.sdel,1);renderSteps();renderPhotos();save();return}
});
$('#steps').addEventListener('input',e=>{const t=e.target;
  if(t.dataset.sname!=null){st.steps[+t.dataset.sname].name=t.value;renderPhotosSel()}
  if(t.dataset.smemo!=null)st.steps[+t.dataset.smemo].memo=t.value;save()});
$('#steps').addEventListener('change',e=>{const t=e.target;if(t.dataset.son!=null){st.steps[+t.dataset.son].on=t.checked;renderPhotosSel();save()}});
$('#addStep').onclick=()=>{st.steps.push({on:true,name:'새 공정',memo:'',def:''});renderSteps();renderPhotosSel();save()};

/* ---------------- 사진 ---------------- */
function stageOptions(sel){
  const o=[['before','시공 전'],...st.steps.map((s,i)=>s.on?['s'+i,'공정: '+s.name]:null).filter(Boolean),['after','시공 후(완성)']];
  return o.map(([v,l])=>`<option value="${v}" ${v===sel?'selected':''}>${esc(l)}</option>`).join('');
}
function autoStages(){
  const on=st.steps.map((s,i)=>s.on?'s'+i:null).filter(Boolean);const n=photos.length;
  photos.forEach((p,i)=>{if(p.manual)return;
    if(n>=3&&i===0)p.stage='before';else if(n>=3&&i>=n-Math.max(1,Math.round(n*0.2)))p.stage='after';
    else if(n<3)p.stage=i===0?'before':'after';
    else{const mid=n-1-Math.max(1,Math.round(n*0.2));const k=on.length?on[Math.min(on.length-1,Math.floor((i-1)/Math.max(1,mid)*on.length))]:'after';p.stage=k}
  });
}
function renderPhotos(){
  autoStages();
  $('#photos').innerHTML=photos.map((p,i)=>`<div class="ph"><div class="im"><img src="${p.url}" alt="사진 ${i+1}"><b>${i+1}</b></div><div>
   <select data-pst="${i}" aria-label="사진 ${i+1} 단계">${stageOptions(p.stage)}</select>
   <input data-pcap="${i}" value="${esc(p.cap)}" placeholder="한 줄 설명 (예: 기존 갈색 타일, 방수 2차 도포)" style="margin-top:6px">
   <div class="ctl"><button class="sm" data-pup="${i}">↑ 앞으로</button><button class="sm" data-pdn="${i}">↓ 뒤로</button><button class="sm" data-pdel="${i}">빼기</button></div></div></div>`).join('');
}
function renderPhotosSel(){$$('[data-pst]').forEach(s=>{s.innerHTML=stageOptions(photos[+s.dataset.pst].stage)})}
function addFiles(list){let n=0;for(const f of list){if(!/^image\//.test(f.type))continue;if(photos.length>=40){toast('사진은 40장까지 넣을 수 있어요');break}photos.push({url:URL.createObjectURL(f),name:f.name,stage:'after',cap:'',manual:false});n++}if(n)toast(`사진 ${n}장을 넣었어요. 단계와 설명을 확인해 주세요`);renderPhotos()}
$('#drop').onclick=()=>$('#files').click();
$('#drop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#files').click()}};
$('#files').onchange=e=>{addFiles(e.target.files);e.target.value=''};
['dragover','dragenter'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.add('hot')}));
['dragleave','drop'].forEach(t=>$('#drop').addEventListener(t,e=>{e.preventDefault();$('#drop').classList.remove('hot')}));
$('#drop').addEventListener('drop',e=>addFiles(e.dataTransfer.files));
$('#photos').addEventListener('change',e=>{const t=e.target;if(t.dataset.pst!=null){const p=photos[+t.dataset.pst];p.stage=t.value;p.manual=true}});
$('#photos').addEventListener('input',e=>{const t=e.target;if(t.dataset.pcap!=null)photos[+t.dataset.pcap].cap=t.value});
$('#photos').addEventListener('click',e=>{
  const mv=(i,j)=>{if(j<0||j>=photos.length)return;[photos[i],photos[j]]=[photos[j],photos[i]];photos[i].manual=photos[j].manual=true;renderPhotos()};
  const u=e.target.closest('[data-pup]');if(u)return mv(+u.dataset.pup,+u.dataset.pup-1);
  const d=e.target.closest('[data-pdn]');if(d)return mv(+d.dataset.pdn,+d.dataset.pdn+1);
  const x=e.target.closest('[data-pdel]');if(x){const i=+x.dataset.pdel;URL.revokeObjectURL(photos[i].url);photos.splice(i,1);renderPhotos()}
});

/* ---------------- 지역·주소 ---------------- */
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function region(){
  const city=clean($('#city').value),dong=clean($('#dong').value);
  const toks=city.split(' ').filter(Boolean);
  const si=(toks[0]||'').replace(/(특별시|광역시|특별자치시|특별자치도)$/,'');
  const siShort=si.length>2&&/[시군]$/.test(si)?si.slice(0,-1):si; // 부천시→부천
  const gu=toks.slice(1).join(' ');
  return{city,dong,siShort,gu,short:[siShort,dong].filter(Boolean).join(' '),full:[city,dong].filter(Boolean).join(' ')};
}
function bname(){const b=clean($('#bname').value);return b}
function autoSite(){const r=region();return clean([r.full,bname()].join(' '))}
const HO=/\d+\s*동\s*\d+\s*호|\d{3,4}\s*호|\d+-\d+호/;
function checkAddr(){$('#addrWarn').hidden=!HO.test($('#siteAddr').value)}
['city','dong','bname'].forEach(id=>$('#'+id).addEventListener('input',()=>{if(st.siteAuto){$('#siteAddr').value=autoSite()}mapLink()}));
$('#siteAddr').addEventListener('input',()=>{st.siteAuto=$('#siteAddr').value.trim()===''||$('#siteAddr').value===autoSite();checkAddr();mapLink()});
function mapQ(){const w=st.mapw;if(w==='none')return'';if(w==='biz')return clean($('#bizAddr').value)||clean($('#biz').value);return clean($('#siteAddr').value.replace(HO,''))||autoSite()}
function mapLink(){const q=mapQ();const a=$('#mapLink');a.hidden=!q;a.href=q?'https://map.naver.com/p/search/'+encodeURIComponent(q):'#'}
$$('input[name=mapw]').forEach(r=>r.addEventListener('change',()=>{st.mapw=r.value;mapLink();save()}));
$('#bizAddr').addEventListener('input',mapLink);$('#biz').addEventListener('input',mapLink);

/* ---------------- 문장 생성 ---------------- */
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const jo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+a;return w+(((c-0xAC00)%28)?a:b)}; // 받침 있으면 a
const 을=w=>jo(w,'을','를'),이=w=>jo(w,'이','가'),은=w=>jo(w,'은','는'),으로=w=>{const c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return w+'으로';const f=(c-0xAC00)%28;return w+(f&&f!==8?'으로':'로')},과=w=>jo(w,'과','와');
const sent=s=>{s=clean(s);if(!s)return'';return/[.!?"']$/.test(s)?s:s+'.'};
const lines=s=>String(s||'').split(/\n+/).map(clean).filter(Boolean);

const ML=['worry','cause','mat','result','voice','tips'];
function read(){const o={};F.forEach(k=>o[k]=ML.includes(k)?String($('#'+k).value).trim():clean($('#'+k).value));o.useFaq=$('#useFaq').checked;return o}
function validate(d){
  const need=[['biz','업체명'],['phone','연락처'],['city','시·군·구'],['dong','동·읍·면'],['job','공사 이름'],['worry','손님이 말한 문제'],['result','결과']];
  for(const [k,l] of need)if(!d[k]){toast(l+'을(를) 적어 주세요');$('#'+k).focus();return false}
  return true;
}

function build(seed){
  const d=read(),t=TRADES[st.trade],r=rng(seed),R=region(),B=d.bname,bt=d.btype;
  const place=clean([R.short,B||bt].join(' '));           // 부천 상동 래미안
  const placeFull=clean([R.full,B||bt].join(' '));        // 부천시 원미구 상동 래미안
  const job=d.job, kw=clean(R.siShort+' '+job), kw2=clean(R.dong+' '+job);
  const scope=d.size?clean(d.size)+' ':'';
  const blocks=[]; // {t:'p'|'h'|'blank'|'photo'|'map'|'b', text, n, cap}
  const P=t=>blocks.push({t:'p',text:t}), H=t=>blocks.push({t:'h',text:t}), BL=()=>blocks.push({t:'blank'}), Bd=t=>blocks.push({t:'b',text:t});
  let pn=0;const used=new Set();
  const putPhotos=stage=>{photos.forEach((p,i)=>{if(p.stage===stage&&!used.has(i)){used.add(i);pn++;blocks.push({t:'photo',n:i+1,cap:p.cap||defaultCap(stage)})}})};
  const defaultCap=s=>s==='before'?'시공 전 모습':s==='after'?'시공 후 모습':(st.steps[+s.slice(1)]?.name||'작업 과정');
  let sec=0;const S=title=>{sec++;BL();H(sec+'. '+title)};

  // 도입
  P(pick(r,['안녕하세요.','안녕하세요, 반갑습니다.','안녕하세요. 오늘도 현장 이야기를 들고 왔습니다.']));
  P(`${d.bizArea?d.bizArea+'에서 ':''}${d.spec?d.spec+' ':''}${d.biz}입니다.`.replace(/\s+/g,' '));
  BL();
  const ws=[sent(d.worry)];const extra=t.worries.filter(w=>!d.worry.includes(w.slice(0,6)));
  P(pick(r,['혹시 이런 고민 있으신가요?','이런 문제로 고민하고 계신가요?','요즘 이런 문의를 많이 받습니다.']));
  extra.map(w=>[r(),w]).sort((a,b)=>a[0]-b[0]).slice(0,2+Math.floor(r()*2)).forEach(([,w])=>P('"'+w+'"'));
  BL();
  P(`오늘 소개해 드릴 현장은 ${placeFull} ${scope}${job} 현장입니다.`.replace(/\s+/g,' '));
  P(pick(r,['이번 고객님께서는 ','이번 현장 고객님께서는 ','연락 주신 고객님께서는 '])+sent(lines(d.worry).join(' ')).replace(/^(손님이|고객님이|고객님께서)\s*/,''));
  P(pick(r,['어떤 과정을 거쳐 바뀌었는지 시공 전부터 하나씩 보여 드리겠습니다.','시공 전 모습부터 완성까지 순서대로 소개해 드릴게요.','공사 전 상태부터 마무리까지 차근차근 보여 드리겠습니다.']));
  putPhotos('_intro');

  // 1. 시공 전
  S(`${place} ${job}, 시공 전 모습`);
  putPhotos('before');
  if(d.cause)lines(d.cause).forEach(l=>P(sent(l)));
  else P(pick(r,['먼저 현장 상태부터 꼼꼼하게 확인했습니다.','작업 전에 현장 상태를 먼저 살펴봤습니다.']));
  P(pick(r,[`현장을 직접 보고 고객님과 작업 범위를 정한 뒤 ${job} 작업을 시작했습니다.`,`상태를 확인한 뒤 고객님과 상의해 ${job} 작업 방향을 정했습니다.`]));

  // 2. 정보
  S(t.info[0]);P(t.info[1]);

  // 3. 공사 기간·순서
  const on=st.steps.map((s,i)=>({...s,i})).filter(s=>s.on&&clean(s.name));
  if(on.length){
    S(d.days?`전체 공사 기간은 ${d.days}`:`${job} 진행 순서`);
    if(d.days)P(`이번 ${R.dong} ${job}은 ${d.days} 일정으로 진행했습니다. 순서는 다음과 같습니다.`.replace(job+'은',은(job)));
    else P(`이번 ${R.dong} ${job}은 아래 순서로 진행했습니다.`.replace(job+'은',은(job)));
    P(on.map((s,k)=>`${k+1}) ${clean(s.name)}`).join('  '));
  }
  // 4~ 공정별
  on.forEach(s=>{
    S(clean(s.name));
    putPhotos('s'+s.i);
    const memo=lines(s.memo);
    if(memo.length)memo.forEach(l=>P(sent(l)));else if(s.def)P(s.def);
  });
  // 자재
  if(d.mat){S('사용한 자재와 규격');lines(d.mat).forEach(l=>P('- '+l.replace(/^[-·•]\s*/,'')));P(pick(r,['자재는 현장 상태와 고객님 취향에 맞춰 함께 골랐습니다.','자재는 고객님과 샘플을 보며 함께 정했습니다.']))}
  // 완료
  S(`${place} ${job}, 시공 완료`);
  putPhotos('after');
  lines(d.result).forEach(l=>P(sent(l)));
  if(d.voice){BL();lines(d.voice).forEach(l=>Bd(sent(l)))}
  // 남은 사진(단계가 지워진 것)
  photos.forEach((p,i)=>{if(!used.has(i)){used.add(i);blocks.push({t:'photo',n:i+1,cap:p.cap||'현장 사진'})}});
  // 관리 팁
  const tl=lines(d.tips);if(tl.length){S(pick(r,[`${job} 후 이렇게 관리해 주세요`,`오래 깨끗하게 쓰는 관리 팁`,`시공 후 관리 방법`]));tl.forEach(l=>P('- '+sent(l.replace(/^[-·•]\s*/,''))))}
  // FAQ
  if(d.useFaq){S(`${kw} 자주 묻는 질문`);t.faq.forEach(([q,a])=>{Bd('Q. '+q);P('A. '+a);BL()});blocks.pop()}
  // 비용
  S(`${kw} 비용 안내`);
  if(d.cost)P(`이번 현장은 ${d.cost} 정도로 진행했습니다. 같은 ${job}이라도 현장 상태와 범위, 자재에 따라 비용이 달라질 수 있으니 정확한 금액은 현장 확인 후 안내해 드립니다.`.replace(job+'이라도',jo(job,'이라도','라도')));
  else P(`${job} 비용은 현장 상태와 작업 범위, 자재에 따라 달라집니다. 사진을 보내 주시거나 방문 상담 후 정확한 견적을 안내해 드립니다.`.replace(job+' 비용은',job+' 비용은'));
  // 마무리
  S('마무리');
  P(pick(r,[`${R.siShort}${R.gu?' '+R.gu:''} ${R.dong} 근처에서 ${job} 때문에 고민이시면 편하게 연락 주세요.`,`${R.short} 주변에서 ${job} 알아보고 계신다면 부담 없이 문의 주세요.`,`${R.siShort} 지역에서 ${job} 필요하시면 언제든 연락 주세요.`]).replace(/\s+/g,' '));
  P(pick(r,['현장 상태를 먼저 정확히 확인하고, 꼭 필요한 작업만 정직하게 안내해 드리겠습니다.','처음 상담부터 마무리까지 책임지고 꼼꼼하게 시공하겠습니다.','작은 부분까지 신경 써서 오래 쓰실 수 있게 시공하겠습니다.']));
  BL();
  Bd(`${d.biz}`);
  P('연락처: '+d.phone);
  if(d.bizAddr)P('주소: '+d.bizAddr);
  if(d.bizArea)P('시공 지역: '+d.bizArea);
  const site=clean(d.siteAddr.replace(HO,''))||autoSite();
  P('이번 시공 현장: '+site);
  const mq=mapQ();if(mq)blocks.push({t:'map',q:mq});

  // 제목
  const hook=pick(r,t.info?[`${d.days?d.days+' 만에 ':''}완성한 후기`,'시공 전후 비교','현장 시공 후기']:['시공 후기']);
  const tBase=clean(`${R.siShort} ${R.dong} ${B||''} ${job}`);
  const titles=[...new Set([
    clean(`${tBase} 시공 후기`),
    clean(`${R.siShort}${R.gu?' '+R.gu:''} ${R.dong} ${B||bt} ${job}, ${hook}`),
    clean(`${R.dong} ${B||bt} ${job}, ${shortResult(d.result)||'시공 전후 비교'} (${R.siShort} ${t.short})`)
  ])].map(x=>x.replace(/\s+,/g,','));

  // 태그
  const nz=s=>String(s).replace(/[^0-9A-Za-z가-힣]/g,'');
  const tags=[...new Set([nz(R.siShort+job),nz(R.dong+job),B?nz(B+job):'',nz(R.siShort+t.short),nz(R.dong+t.short),R.gu?nz(R.gu.replace(/[구군]$/,'')+job):'',nz(job),...t.tags,nz(job+'후기'),nz(R.siShort+job+'비용'),nz(d.biz)].filter(x=>x&&x.length>1))].slice(0,15);

  return{titles,blocks,tags,kw,kw2,photoCount:photos.length};
}
function shortResult(s){s=clean(s).replace(/[.!]+$/,'');const m=s.split(/[,.]/)[0];return m.length<=18?m:''}

/* ---------------- 출력 ---------------- */
function toHTML(o){
  return o.blocks.map(b=>{
    if(b.t==='blank')return'<p><br></p>';
    if(b.t==='h')return`<p><b><span style="font-size:19px">${esc(b.text)}</span></b></p>`;
    if(b.t==='b')return`<p><b>${esc(b.text)}</b></p>`;
    if(b.t==='photo')return`<p class="phmark"><span style="color:#e8590c"><b>▶ 사진 ${b.n} 넣는 곳 (사진을 넣고 이 줄은 지우세요)</b></span></p><p style="text-align:center"><b>${esc(b.cap)}</b></p>`;
    if(b.t==='map')return`<p><br></p><p class="mapmark"><span style="color:#1d4ed8"><b>▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${esc(b.q)}" 검색 (넣고 이 줄은 지우세요)</b></span></p>`;
    return`<p>${esc(b.text)}</p>`;
  }).join('');
}
function toText(o){
  return o.blocks.map(b=>{
    if(b.t==='blank')return'';
    if(b.t==='photo')return`▶ 사진 ${b.n} 넣는 곳 (사진을 넣고 이 줄은 지우세요)\n${b.cap}`;
    if(b.t==='map')return`\n▶ 지도 넣는 곳: 블로그 '장소' 버튼 → "${b.q}" 검색 (넣고 이 줄은 지우세요)`;
    return b.text;
  }).join('\n');
}
function render(){
  if(!out)return;
  $('#outEmpty').hidden=true;$('#outBody').hidden=false;$('#regen').disabled=false;
  const cur=$('#title').value&&out.titles.includes($('#title').value)?$('#title').value:out.titles[0];
  $('#titles').innerHTML=out.titles.map((t,i)=>`<label><input type="radio" name="tp" value="${i}" ${t===cur?'checked':''}><span>${esc(t)} <small class="mute">(${t.length}자)</small></span></label>`).join('');
  $('#title').value=cur;
  $('#preview').innerHTML=toHTML(out);
  $('#tagbox').textContent=out.tags.map(t=>'#'+t).join(' ');
  check();
}
document.addEventListener('change',e=>{if(e.target.name==='tp'){$('#title').value=out.titles[+e.target.value];check()}});
$('#title').addEventListener('input',check);
const cnt=(h,n)=>{if(!n)return 0;let c=0,i=0;while((i=h.indexOf(n,i))>=0){c++;i+=n.length}return c};
function check(){
  if(!out)return;const t=$('#title').value,txt=toText(out),R=region(),job=clean($('#job').value);
  const body=txt.replace(/▶[^\n]*\n?/g,'');
  const kwN=cnt(body,job),dN=cnt(body,R.dong);
  const rows=[
    [`제목 ${t.length}자 (20~40자 권장)`,t.length>=15&&t.length<=42],
    ['제목 앞쪽에 지역 이름',t.indexOf(R.siShort)>-1&&t.indexOf(R.siShort)<10||t.indexOf(R.dong)>-1&&t.indexOf(R.dong)<10],
    ['제목에 공사 이름',!!job&&t.includes(job)],
    ['제목에 특수문자 없음',!/[★☆◆◇■□●○▶◀【】♥♡※✔|#~^]/.test(t)],
    [`본문 ${body.length.toLocaleString()}자 (1,500자 이상 권장)`,body.length>=1500],
    [`본문에 공사 이름 ${kwN}번 (4~15번 적당)`,kwN>=4&&kwN<=15],
    [`본문에 동네 이름 ${dN}번 (3번 이상)`,dN>=3],
    [`사진 ${out.photoCount}장 (10장 이상 권장)`,out.photoCount>=10],
    ['사진 설명 모두 적음',photos.length>0&&photos.every(p=>clean(p.cap))],
    ['사장님 한마디(실제 경험)',!!clean($('#voice').value)],
    [`태그 ${out.tags.length}개 (10~15개)`,out.tags.length>=10&&out.tags.length<=15],
    ['손님 집 호수 없음',!HO.test(txt)]
  ];
  $('#check').innerHTML='<b style="font-size:15px">상위 노출 점검</b>'+rows.map(([l,ok])=>`<div><span>${esc(l)}</span><span class="${ok?'good':'bad'}">${ok?'좋음':'보완'}</span></div>`).join('');
}

/* ---------------- 버튼 ---------------- */
function countMonth(){const m=new Date().toISOString().slice(0,7);st.month=st.month||{};st.month[m]=(st.month[m]||0)+1;$('#monthCount').textContent=st.month[m];save()}
$('#gen').onclick=()=>{const d=read();if(!validate(d))return;st.seed=Math.floor(Math.random()*1e9)+1;out=build(st.seed);render();countMonth();
  $('#genMsg').textContent='글이 완성됐어요. 오른쪽(휴대폰은 아래)에서 확인하고 복사하세요.';
  if(innerWidth<1000)$('#out').scrollIntoView({behavior:'smooth'})};
$('#regen').onclick=()=>{const d=read();if(!validate(d))return;st.seed=Math.floor(Math.random()*1e9)+1;out=build(st.seed);$('#title').value='';render();toast('다른 문장으로 다시 만들었어요')};

async function copyText(text,what){try{await navigator.clipboard.writeText(text);toast(what+' 복사했어요. 블로그에 붙여넣으세요')}catch(e){fallbackCopy(text,false);toast(what+' 복사했어요')}}
function fallbackCopy(content,isHtml){
  const el=document.createElement(isHtml?'div':'textarea');
  if(isHtml){el.contentEditable='true';el.innerHTML=content}else el.value=content;
  el.style.cssText='position:fixed;left:-9999px;top:0;white-space:pre-wrap';document.body.appendChild(el);
  if(isHtml){const rg=document.createRange();rg.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(rg)}else el.select();
  try{document.execCommand('copy')}catch(e){}el.remove();
}
$('#cpTitle').onclick=()=>copyText($('#title').value,'제목을');
$('#cpText').onclick=()=>out&&copyText(toText(out),'본문 글자를');
$('#cpHtml').onclick=async()=>{if(!out)return;const html=toHTML(out).replace(/ class="(phmark|mapmark)"/g,''),txt=toText(out);
  try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([txt],{type:'text/plain'})})]);toast('본문을 서식 그대로 복사했어요. 블로그 본문에 붙여넣으세요')}
  catch(e){fallbackCopy(html,true);toast('본문을 복사했어요. 블로그 본문에 붙여넣으세요')}};
$('#cpTags').onclick=()=>out&&copyText(out.tags.map(t=>'#'+t).join(' '),'태그를');
$('#cpMapQ').onclick=()=>{const q=mapQ();if(!q){toast('지도 넣지 않음으로 되어 있어요');return}copyText(q,'지도 검색어를')};
$('#cpAcct').onclick=()=>copyText(`${CONFIG.bankName} ${CONFIG.accountNo} ${CONFIG.accountHolder}`,'계좌를');

$('#demo').onclick=()=>{
  if(!confirm('예시 내용으로 채울까요? 지금 적은 현장 내용은 바뀌어요. (업체 정보가 비어 있을 때만 예시 업체로 채워요)'))return;
  setTrade('bath',true);
  const v={city:'부천시 원미구',dong:'상동',bname:'○○아파트',btype:'아파트',job:'욕실 리모델링',size:'32평',days:'3일',cost:'',worry:'욕실이 오래돼서 어둡고, 아랫집 누수가 걱정돼 전체를 새로 바꾸고 싶다고 하셨어요',cause:'짙은 갈색 타일과 오래된 욕조가 있었고, 줄눈 곳곳이 깨져 검게 변해 있었습니다',mat:'벽 300×600 연회색 무광 포세린 타일\n바닥 300×300 논슬립 타일\n도막 방수 2회',result:'어둡던 욕실이 밝고 넓어 보이는 공간으로 바뀌었고, 물을 흘려 누수가 없는 것까지 확인했습니다',voice:'철거해 보니 기존 방수층이 많이 떨어져 있어서, 이번에 바꾸시길 정말 잘하셨다고 말씀드렸습니다'};
  Object.entries(v).forEach(([k,x])=>$('#'+k).value=x);
  if(!$('#biz').value){$('#biz').value='예시욕실(가상 업체)';$('#phone').value='010-0000-0000';$('#spec').value='욕실 리모델링 전문';$('#bizArea').value='부천·인천'}
  st.siteAuto=true;$('#siteAddr').value=autoSite();mapLink();save();toast('예시로 채웠어요. 사진을 넣고 글 만들기를 눌러 보세요');
};
$('#resetAll').onclick=()=>{if(!confirm('현장 내용과 사진을 모두 지울까요? (업체 정보는 남겨 둬요)'))return;
  F.filter(k=>!BIZ.includes(k)).forEach(k=>{const e=$('#'+k);e.value=e.tagName==='SELECT'?e.options[0].value:''});
  photos.forEach(p=>URL.revokeObjectURL(p.url));photos=[];setTrade(st.trade,true);out=null;$('#outEmpty').hidden=false;$('#outBody').hidden=true;$('#regen').disabled=true;st.siteAuto=true;save();toast('지웠어요')};
document.addEventListener('input',e=>{if(F.includes(e.target.id))save()});
$('#useFaq').onchange=()=>{st.useFaq=$('#useFaq').checked;save()};

/* ---------------- 결제 표시 ---------------- */
function payInfo(){
  $('#heroPrice').textContent=`글 1건 ${won(CONFIG.price)}`;$('#pPrice').textContent=won(CONFIG.price);
  $('#pBank').textContent=CONFIG.bankName;$('#pAcct').textContent=CONFIG.accountNo;$('#pHolder').textContent=CONFIG.accountHolder;$('#pContact').textContent=CONFIG.contact;
  $('#taxNote').textContent=CONFIG.taxNotice;
  const m=new Date().toISOString().slice(0,7);$('#monthCount').textContent=(st.month&&st.month[m])||0;
}

/* ---------------- 시작 ---------------- */
const had=load();
renderTrades();
if(had&&Array.isArray(st.steps)&&st.steps.length){renderSteps()}else setTrade(st.trade||'bath',true);
$('#useFaq').checked=st.useFaq!==false;
$$('input[name=mapw]').forEach(r=>r.checked=r.value===st.mapw);
if(!$('#siteAddr').value)$('#siteAddr').value=autoSite();
checkAddr();mapLink();payInfo();renderPhotos();
})();

/* ---------------- 샘플 글 (블로그식 목록·본문) ---------------- */
(()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S=window.SAMPLES||[];let filt='전체';
function list(){
  const trades=['전체',...new Set(S.map(x=>x.trade))];
  $('#sFilter').innerHTML=trades.map(t=>`<button type="button" data-sf="${esc(t)}" class="${t===filt?'on':''}">${esc(t)} ${t==='전체'?S.length:S.filter(x=>x.trade===t).length}</button>`).join('');
  const rows=S.filter(x=>filt==='전체'||x.trade===filt).sort((a,b)=>b.date.localeCompare(a.date));
  $('#sGrid').innerHTML=rows.map(x=>`<a class="scard" href="#sample/${esc(x.id)}"><div class="thumb">${esc(x.trade)}<span>사진 ${x.photos}장</span></div><div class="bd"><span class="chip">${esc(x.trade)}</span> <small class="mute">${esc(x.area)} · ${esc(x.date)}</small><h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p></div></a>`).join('')||'<p class="empty">샘플이 없어요.</p>';
}
function post(id){
  const x=S.find(v=>v.id===id);if(!x){location.hash='samples';return}
  let n=0;
  const body=x.body.map(([t,v])=>{
    if(t==='blank')return'<div class="gap"></div>';
    if(t==='h')return`<p class="sh">${esc(v)}</p>`;
    if(t==='b')return`<p><b>${esc(v)}</b></p>`;
    if(t==='photo'){n++;return`<figure><div class="ph2">사진 ${n}</div><figcaption>${esc(v)}</figcaption></figure>`}
    if(t==='map')return`<div class="mapbox">📍 ${esc(v)} — 네이버 블로그 '장소' 버튼으로 넣는 자리</div>`;
    return`<p>${esc(v)}</p>`;
  }).join('');
  $('#sPost').innerHTML=`<div class="backbar" style="margin:0 0 10px"><a href="#samples" class="mute">← 샘플 목록</a></div>
   <span class="chip">${esc(x.trade)}</span>
   <h1>${esc(x.title)}</h1>
   <div class="meta"><div class="av">${esc(x.company.name.slice(0,1))}</div><div><b style="color:var(--ink)">${esc(x.company.name)}</b><br>${esc(x.date)} · 샘플 글 (사진 자리는 회색 상자로 표시)</div></div>
   <div class="txt">${body}</div>
   <div class="stags">${x.tags.map(t=>'#'+esc(t)).join(' ')}</div>
   <div class="row" style="margin-top:22px"><a href="#write"><button class="pri" type="button">이런 글 만들러 가기</button></a><a href="#samples"><button type="button">다른 샘플 보기</button></a></div>`;
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  const isS=h==='samples'||h.startsWith('sample/');
  $('#pageMain').hidden=isS;$('#pageSamples').hidden=!isS;
  if(!isS){if(h){const el=document.getElementById(h);if(el)setTimeout(()=>el.scrollIntoView(),0)}return}
  if(h.startsWith('sample/')){$('#sList').hidden=true;$('#sPost').hidden=false;post(h.slice(7))}
  else{$('#sList').hidden=false;$('#sPost').hidden=true;list()}
  window.scrollTo(0,0);
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sf]');if(b){filt=b.dataset.sf;list()}});
addEventListener('hashchange',route);route();
})();
