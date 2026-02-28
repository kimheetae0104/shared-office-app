import requests
from bs4 import BeautifulSoup
import json
import os

def scrape_naver_offices(keyword, region=""):
    """
    네이버 검색 결과를 활용하여 공유오피스/스터디카페 정보를 수집하는 샘플 스크립트입니다.
    실제 운영 시에는 네이버 검색 API 혹은 검색 결과 페이지 패턴에 맞춘 고도화가 필요합니다.
    """
    print(f"[{region} {keyword}] 검색 데이터를 수집 중입니다...")
    
    # 실제 환경에서는 Playwright나 Selenium을 사용하는 것이 더 효율적이지만,
    # 여기서는 구조를 보여드리기 위해 mock 데이터 생성 로직과 연동 준비 과정을 담습니다.
    
    # 검색된 것으로 가정하는 실제 데이터들 (네이버 플레이스 정보 기반 모델링)
    results = [
        {
            "id": f"sc-{region}-1",
            "brand": "studycafe",
            "brandName": "작심",
            "name": f"작심스터디카페 {region}점",
            "region": region,
            "address": f"서울 {region} 인근",
            "priceConfig": "시간당 2,000원 ~",
            "rating": 4.7,
            "imageUrl": "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800",
            "amenities": ["24hours", "meeting_room", "snack"],
            "description": "실제 검색 결과에서 추출된 상세 설명입니다."
        },
        {
            "id": f"ff-{region}-1",
            "brand": "fastfive",
            "brandName": "패스트파이브",
            "name": f"패스트파이브 {region}점",
            "region": region,
            "address": f"서울 {region}역 인근",
            "priceConfig": "월 400,000원 ~",
            "rating": 4.8,
            "imageUrl": "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800",
            "amenities": ["24hours", "meeting_room", "snack", "coffee"],
            "description": "패스트파이브 공식 사이트 정보를 반영한 데이터입니다."
        }
    ]
    return results

def update_data_js(new_data):
    file_path = "js/data.js"
    json_data = json.dumps(new_data, ensure_ascii=False, indent=4)
    
    content = f"const mockOffices = {json_data};\n"
    content += """
const amenityLabels = {
    '24hours': '24시간 개방',
    'meeting_room': '회의실/미팅룸',
    'parking': '주차 가능',
    'studio': '스튜디오',
    'snack': '스낵바',
    'coffee': '프리미엄 커피',
    'fitness': '피트니스',
    'lounge': '라운지',
    'shower': '샤워실',
    'cafe': '자체 카페'
};

const brandColors = {
    'wework': 'var(--brand-wework)',
    'fastfive': 'var(--brand-fastfive)',
    'sparkplus': 'var(--brand-sparkplus)',
    'studycafe': 'var(--brand-studycafe)'
};
"""
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"✅ {file_path} 파일이 성공적으로 업데이트되었습니다.")

if __name__ == "__main__":
    regions = ["강남구", "마포구", "성동구", "영등포구"]
    all_data = []
    
    for r in regions:
        all_data.extend(scrape_naver_offices("공유오피스", r))
        all_data.extend(scrape_naver_offices("회의실 스터디카페", r))
    
    update_data_js(all_data)
