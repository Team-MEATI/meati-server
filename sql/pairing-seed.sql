-- 페어링 기본 데이터. 여러 번 실행해도 중복으로 안 들어감 (nameEn 기준)
-- 가격(priceAud, marts)은 비워둠. 실제 마트 가격을 확인하고 채우기
INSERT IGNORE INTO pairing
  (category, nameKr, nameEn, description, tasteNote, body, sweetness, acidity, isAlcohol) VALUES
('sauce', '치미추리', 'Chimichurri', '허브와 식초의 산뜻한 맛이 기름진 고기의 느끼함을 잡아줘요.', '상큼함, 허브향, 마늘향', NULL, NULL, NULL, 0),
('sauce', '버섯 크림 소스', 'Creamy Mushroom Sauce', '부드러운 크림이 담백한 부위에 풍미를 더해줘요.', '고소함, 감칠맛', NULL, NULL, NULL, 0),
('sauce', '후추 소스', 'Peppercorn Sauce', '알싸한 후추 맛이 구운 스테이크의 고소함을 살려줘요.', '알싸함, 고소함', NULL, NULL, NULL, 0),
('sauce', '바비큐 소스', 'BBQ Sauce', '달콤하고 훈연 향이 나서 오래 익힌 고기나 다진 고기에 잘 어울려요.', '달콤함, 훈연향', NULL, NULL, NULL, 0),
('side', '매시드 포테이토', 'Mashed Potato', '부드러운 감자가 육즙과 소스를 함께 즐기게 해줘요.', '부드러움, 고소함', NULL, NULL, NULL, 0),
('side', '구운 아스파라거스', 'Grilled Asparagus', '아삭하고 가벼워서 스테이크와 균형이 맞아요.', '아삭함, 담백함', NULL, NULL, NULL, 0),
('side', '코울슬로', 'Coleslaw', '새콤하고 아삭해서 진한 바비큐 요리를 개운하게 해줘요.', '새콤함, 아삭함', NULL, NULL, NULL, 0),
('drink', '쉬라즈', 'Shiraz', '진한 과일 향과 묵직한 맛이 기름진 부위와 잘 어울려요. 호주의 대표 레드 와인이에요.', '검은 과일, 후추향', 5, 2, 3, 1),
('drink', '카베르네 소비뇽', 'Cabernet Sauvignon', '떫은맛이 있어 풍미가 진한 스테이크와 균형이 맞아요.', '블랙커런트, 단단한 떫은맛', 5, 1, 4, 1),
('drink', '피노 누아', 'Pinot Noir', '가볍고 산뜻해서 기름기가 적고 부드러운 부위에 어울려요.', '붉은 과일, 부드러움', 2, 1, 4, 1),
('drink', '진저비어 (무알코올)', 'Ginger Beer (Non-alcoholic)', '톡 쏘는 생강 맛이 바비큐나 다진 고기 요리의 느끼함을 잡아줘요.', '생강향, 달콤함, 탄산', 2, 4, 3, 0),
('drink', '탄산수와 레몬', 'Sparkling Water with Lemon', '어떤 부위와도 잘 어울리고 입안을 깔끔하게 해줘요.', '깔끔함, 탄산', 1, 1, 3, 0);

-- 어울리는 부위 연결. 컴퓨터마다 id가 달라서 이름으로 찾음
INSERT IGNORE INTO pairing_meat_cut (pairingId, meatCutId)
SELECT p.id, m.id
FROM pairing p
JOIN (
            SELECT 'Chimichurri' AS pairing, 'Scotch Fillet' AS cut
  UNION ALL SELECT 'Chimichurri', 'Sirloin'
  UNION ALL SELECT 'Creamy Mushroom Sauce', 'Eye Fillet'
  UNION ALL SELECT 'Creamy Mushroom Sauce', 'Sirloin'
  UNION ALL SELECT 'Peppercorn Sauce', 'Scotch Fillet'
  UNION ALL SELECT 'Peppercorn Sauce', 'Eye Fillet'
  UNION ALL SELECT 'Peppercorn Sauce', 'Sirloin'
  UNION ALL SELECT 'BBQ Sauce', 'Brisket'
  UNION ALL SELECT 'BBQ Sauce', 'Beef Mince'
  UNION ALL SELECT 'Mashed Potato', 'Eye Fillet'
  UNION ALL SELECT 'Mashed Potato', 'Brisket'
  UNION ALL SELECT 'Mashed Potato', 'Beef Mince'
  UNION ALL SELECT 'Grilled Asparagus', 'Scotch Fillet'
  UNION ALL SELECT 'Grilled Asparagus', 'Eye Fillet'
  UNION ALL SELECT 'Grilled Asparagus', 'Sirloin'
  UNION ALL SELECT 'Coleslaw', 'Brisket'
  UNION ALL SELECT 'Coleslaw', 'Beef Mince'
  UNION ALL SELECT 'Shiraz', 'Scotch Fillet'
  UNION ALL SELECT 'Shiraz', 'Brisket'
  UNION ALL SELECT 'Cabernet Sauvignon', 'Scotch Fillet'
  UNION ALL SELECT 'Cabernet Sauvignon', 'Sirloin'
  UNION ALL SELECT 'Pinot Noir', 'Eye Fillet'
  UNION ALL SELECT 'Ginger Beer (Non-alcoholic)', 'Brisket'
  UNION ALL SELECT 'Ginger Beer (Non-alcoholic)', 'Beef Mince'
  UNION ALL SELECT 'Sparkling Water with Lemon', 'Scotch Fillet'
  UNION ALL SELECT 'Sparkling Water with Lemon', 'Eye Fillet'
  UNION ALL SELECT 'Sparkling Water with Lemon', 'Sirloin'
  UNION ALL SELECT 'Sparkling Water with Lemon', 'Brisket'
  UNION ALL SELECT 'Sparkling Water with Lemon', 'Beef Mince'
) link ON link.pairing = p.nameEn
JOIN meat_cut m ON m.nameEn = link.cut;

SELECT COUNT(*) AS pairing_count FROM pairing;
SELECT COUNT(*) AS link_count FROM pairing_meat_cut;
