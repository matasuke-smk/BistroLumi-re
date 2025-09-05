/**
 * Bistro Lumière - 共通JavaScript機能
 * ハンバーガーメニュー、スムーズスクロール、ヘッダー制御
 */

document.addEventListener('DOMContentLoaded', function() {
  // 共通要素の取得
  const hamburger = document.querySelector('.header__hamburger');
  const mobileNav = document.querySelector('.header__nav--mobile');
  const header = document.querySelector('.header');

  /**
   * ハンバーガーメニューの初期化と制御
   */
  function initHamburgerMenu() {
    if (!hamburger || !mobileNav) return;

    // クリックイベント
    hamburger.addEventListener('click', toggleMobileMenu);
    
    // キーボードイベント（Enterキー、Spaceキー）
    hamburger.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleMobileMenu();
      }
    });

    // モバイルナビのリンククリック時にメニューを閉じる
    const mobileNavLinks = mobileNav.querySelectorAll('.header__nav-link');
    mobileNavLinks.forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // メニュー外クリック時にメニューを閉じる
    document.addEventListener('click', function(e) {
      const isMenuOpen = mobileNav.classList.contains('is-open');
      const isClickInsideMenu = mobileNav.contains(e.target);
      const isClickOnHamburger = hamburger.contains(e.target);

      if (isMenuOpen && !isClickInsideMenu && !isClickOnHamburger) {
        closeMobileMenu();
      }
    });

    // Escapeキーでメニューを閉じる
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        closeMobileMenu();
        hamburger.focus(); // フォーカスをハンバーガーボタンに戻す
      }
    });
  }

  /**
   * モバイルメニューの開閉切り替え
   */
  function toggleMobileMenu() {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    
    if (isExpanded) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  /**
   * モバイルメニューを開く
   */
  function openMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'メニューを閉じる');
    mobileNav.classList.add('is-open');
    
    // 最初のリンクにフォーカス（アクセシビリティ向上）
    const firstLink = mobileNav.querySelector('.header__nav-link');
    if (firstLink) {
      setTimeout(() => firstLink.focus(), 300); // CSSアニメーション後にフォーカス
    }
  }

  /**
   * モバイルメニューを閉じる
   */
  function closeMobileMenu() {
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'メニューを開く');
    mobileNav.classList.remove('is-open');
  }

  /**
   * スクロール時のヘッダー制御
   */
  function initHeaderScrollControl() {
    if (!header) return;

    let lastScrollY = 0;
    let ticking = false;

    function updateHeader() {
      const scrollY = window.scrollY;

      // スクロール時のシャドウ追加
      if (scrollY > 0) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }

      lastScrollY = scrollY;
      ticking = false;
    }

    // パフォーマンス最適化：requestAnimationFrameを使用
    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }

    // パッシブイベントリスナーでパフォーマンス向上
    window.addEventListener('scroll', requestTick, { passive: true });
  }

  /**
   * スムーズスクロール機能
   */
  function initSmoothScroll() {
    // ページ内リンクのスムーズスクロール
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
      link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        
        // 空のハッシュまたは#のみの場合はページトップへ
        if (href === '#' || href === '') {
          e.preventDefault();
          smoothScrollTo(0);
          return;
        }

        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
          e.preventDefault();
          const headerHeight = header ? header.offsetHeight : 0;
          const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
          
          smoothScrollTo(targetPosition);
          
          // モバイルメニューが開いている場合は閉じる
          if (mobileNav && mobileNav.classList.contains('is-open')) {
            closeMobileMenu();
          }
        }
      });
    });
  }

  /**
   * 指定位置までスムーズスクロール
   * @param {number} targetPosition - スクロール先の位置
   */
  function smoothScrollTo(targetPosition) {
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    const duration = 800; // スクロール時間（ミリ秒）
    let start = null;

    function animation(currentTime) {
      if (start === null) start = currentTime;
      const timeElapsed = currentTime - start;
      const progress = Math.min(timeElapsed / duration, 1);

      // イージング関数（ease-in-out）
      const easeInOutQuad = progress < 0.5 
        ? 2 * progress * progress 
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      window.scrollTo(0, startPosition + distance * easeInOutQuad);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    }

    requestAnimationFrame(animation);
  }

  /**
   * レスポンシブ対応：画面サイズ変更時の処理
   */
  function initResponsiveHandling() {
    let resizeTimer;

    window.addEventListener('resize', function() {
      // デバウンス処理でパフォーマンス向上
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        // PC表示に切り替わった時はモバイルメニューを閉じる
        if (window.innerWidth >= 768 && mobileNav && mobileNav.classList.contains('is-open')) {
          closeMobileMenu();
        }
        
        // デスクトップ表示に切り替わった時はメニューアコーディオンの状態をリセット
        if (window.innerWidth >= 1024) {
          resetMenuAccordions();
        }
      }, 150);
    });
  }

  /**
   * エラーハンドリング
   */
  function handleError(error, functionName) {
    console.error(`Bistro Lumière - Error in ${functionName}:`, error);
  }

  /**
   * ヒーローセクションのスライドショー機能
   */
  function initHeroSlideshow() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const slides = hero.querySelectorAll('.hero__slide');
    const dots = hero.querySelectorAll('.hero__nav-dot');
    const prevButton = hero.querySelector('.hero__arrow--prev');
    const nextButton = hero.querySelector('.hero__arrow--next');

    if (!slides.length) return;

    let currentSlide = 0;
    let slideshowTimer = null;
    const slideDuration = 5000; // 5秒間隔

    /**
     * 指定されたスライドに切り替え
     * @param {number} slideIndex - スライドのインデックス
     */
    function goToSlide(slideIndex) {
      // 現在のスライドを非アクティブに
      slides[currentSlide].classList.remove('hero__slide--active');
      dots[currentSlide]?.classList.remove('hero__nav-dot--active');

      // 新しいスライドをアクティブに
      currentSlide = slideIndex;
      slides[currentSlide].classList.add('hero__slide--active');
      dots[currentSlide]?.classList.add('hero__nav-dot--active');
    }

    /**
     * 次のスライドに進む
     */
    function nextSlide() {
      const nextIndex = (currentSlide + 1) % slides.length;
      goToSlide(nextIndex);
    }

    /**
     * 前のスライドに戻る
     */
    function prevSlide() {
      const prevIndex = (currentSlide - 1 + slides.length) % slides.length;
      goToSlide(prevIndex);
    }

    /**
     * 自動スライドショーを開始
     */
    function startSlideshow() {
      stopSlideshow(); // 既存のタイマーをクリア
      slideshowTimer = setInterval(nextSlide, slideDuration);
    }

    /**
     * 自動スライドショーを停止
     */
    function stopSlideshow() {
      if (slideshowTimer) {
        clearInterval(slideshowTimer);
        slideshowTimer = null;
      }
    }

    // ドットナビゲーションのクリックイベント
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        goToSlide(index);
        stopSlideshow();
        // 一時停止後に再開
        setTimeout(startSlideshow, 3000);
      });

      // キーボードイベント
      dot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToSlide(index);
          stopSlideshow();
          setTimeout(startSlideshow, 3000);
        }
      });
    });

    // 矢印ナビゲーションのクリックイベント
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        nextSlide();
        stopSlideshow();
        setTimeout(startSlideshow, 3000);
      });

      nextButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          nextSlide();
          stopSlideshow();
          setTimeout(startSlideshow, 3000);
        }
      });
    }

    if (prevButton) {
      prevButton.addEventListener('click', () => {
        prevSlide();
        stopSlideshow();
        setTimeout(startSlideshow, 3000);
      });

      prevButton.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          prevSlide();
          stopSlideshow();
          setTimeout(startSlideshow, 3000);
        }
      });
    }

    // タッチスワイプ対応（モバイル）
    let touchStartX = 0;
    let touchEndX = 0;

    hero.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    hero.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });

    function handleSwipe() {
      const swipeThreshold = 50;
      const swipeDistance = touchEndX - touchStartX;

      if (Math.abs(swipeDistance) > swipeThreshold) {
        if (swipeDistance > 0) {
          prevSlide();
        } else {
          nextSlide();
        }
        stopSlideshow();
        setTimeout(startSlideshow, 3000);
      }
    }

    // マウスオーバー時にスライドショーを一時停止
    hero.addEventListener('mouseenter', stopSlideshow);
    hero.addEventListener('mouseleave', startSlideshow);

    // フォーカス時にスライドショーを一時停止（アクセシビリティ）
    hero.addEventListener('focusin', stopSlideshow);
    hero.addEventListener('focusout', (e) => {
      // フォーカスがヒーロー外に移動した場合のみ再開
      if (!hero.contains(e.relatedTarget)) {
        startSlideshow();
      }
    });

    // ページが非アクティブになった時にスライドショーを停止
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopSlideshow();
      } else {
        startSlideshow();
      }
    });

    // 初期状態を確実に設定
    goToSlide(0);
    
    // 短い間隔で最初の切り替えを実行、その後通常間隔に
    setTimeout(() => {
      nextSlide(); // 2番目のスライドに切り替え
      // 通常の自動スライドショーを開始
      startSlideshow();
    }, 3000); // 3秒後に2番目に切り替え、以後5秒間隔

    // 画像の遅延読み込み
    slides.forEach((slide, index) => {
      const img = slide.querySelector('.hero__slide-image');
      if (img && index > 0) {
        // 最初の画像以外は遅延読み込み
        img.loading = 'lazy';
      }
    });
  }

  /**
   * スクロールアニメーション機能
   */
  function initScrollAnimations() {
    // Intersection Observer APIをサポートしているかチェック
    if (!('IntersectionObserver' in window)) {
      // サポートしていない場合は全要素を表示
      const elements = document.querySelectorAll('.fade-in');
      elements.forEach(el => el.classList.add('visible'));
      return;
    }

    // アニメーション対象の要素を取得
    const animatedElements = document.querySelectorAll('.section');
    
    // 各セクション内の要素にfade-inクラスを追加
    animatedElements.forEach(section => {
      const header = section.querySelector('.section__header');
      if (header) {
        header.classList.add('fade-in');
      }

      // セクション固有の要素にもアニメーションを追加
      const sectionClass = section.classList[0];
      
      switch (sectionClass) {
        case 'concept':
          const conceptText = section.querySelector('.concept__text');
          const conceptImage = section.querySelector('.concept__image');
          if (conceptText) conceptText.classList.add('fade-in');
          if (conceptImage) conceptImage.classList.add('fade-in');
          break;

        case 'menu':
          const menuItems = section.querySelectorAll('.menu__item');
          menuItems.forEach((item, index) => {
            item.classList.add('fade-in');
            // 少しずつ遅延させてアニメーション
            item.style.transitionDelay = `${index * 0.1}s`;
          });
          const menuFooter = section.querySelector('.menu__footer');
          if (menuFooter) menuFooter.classList.add('fade-in');
          break;

        case 'news':
          const newsItems = section.querySelectorAll('.news__item');
          newsItems.forEach((item, index) => {
            item.classList.add('fade-in');
            item.style.transitionDelay = `${index * 0.1}s`;
          });
          const newsFooter = section.querySelector('.news__footer');
          if (newsFooter) newsFooter.classList.add('fade-in');
          break;

        case 'access':
          const accessTop = section.querySelector('.access__top');
          const accessMap = section.querySelector('.access__map');
          const accessReservation = section.querySelector('.access__reservation');
          const accessFooter = section.querySelector('.access__footer');
          if (accessTop) accessTop.classList.add('fade-in');
          if (accessReservation) {
            accessReservation.classList.add('fade-in');
            accessReservation.style.transitionDelay = '0.1s';
          }
          if (accessMap) {
            accessMap.classList.add('fade-in');
            accessMap.style.transitionDelay = '0.2s';
          }
          if (accessFooter) accessFooter.classList.add('fade-in');
          break;
      }
    });

    // Intersection Observerのオプション
    const observerOptions = {
      threshold: 0.1, // 10%が表示されたらトリガー
      rootMargin: '0px 0px -50px 0px' // 下から50px上でトリガー
    };

    // Intersection Observerのコールバック
    const observerCallback = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // アニメーション完了後にObserverの監視を停止（パフォーマンス向上）
          setTimeout(() => {
            observer.unobserve(entry.target);
          }, 1000);
        }
      });
    };

    // Observer作成
    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // 全てのfade-in要素を監視
    const fadeInElements = document.querySelectorAll('.fade-in');
    fadeInElements.forEach(element => {
      observer.observe(element);
    });

    // 画面サイズが小さい場合はアニメーション時間を短縮
    if (window.innerWidth <= 768) {
      const style = document.createElement('style');
      style.textContent = `
        .fade-in {
          transition-duration: 0.5s !important;
        }
      `;
      document.head.appendChild(style);
    }
  }

  /**
   * 画像の遅延読み込み強化
   */
  function initEnhancedLazyLoading() {
    // ブラウザがnative lazy loadingをサポートしている場合はそちらを使用
    if ('loading' in HTMLImageElement.prototype) {
      return; // loading="lazy"属性で十分
    }

    // Intersection Observerを使用した遅延読み込み（フォールバック）
    if (!('IntersectionObserver' in window)) {
      return; // 古いブラウザではそのまま読み込み
    }

    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    const imageObserverOptions = {
      threshold: 0,
      rootMargin: '50px 0px' // 50px手前で読み込み開始
    };

    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.src; // 実際の読み込みをトリガー
          img.classList.remove('lazy');
          imageObserver.unobserve(img);
        }
      });
    }, imageObserverOptions);

    lazyImages.forEach(img => {
      img.classList.add('lazy');
      imageObserver.observe(img);
    });
  }

  /**
   * メニューページのアコーディオン機能
   */
  function initMenuAccordions() {
    // メインアコーディオン（ランチ/ディナー）
    initMainAccordions();
  }

  /**
   * デスクトップ表示時にメニューアコーディオンの状態をリセット
   */
  function resetMenuAccordions() {
    const mainHeaders = document.querySelectorAll('.menu-accordion__header');
    const mainContents = document.querySelectorAll('.menu-accordion__content');
    
    // すべてのヘッダーの状態をリセット
    mainHeaders.forEach(header => {
      header.setAttribute('aria-expanded', 'false');
    });
    
    // すべてのコンテンツの開閉状態をリセット
    mainContents.forEach(content => {
      content.classList.remove('is-open');
    });
  }

  /**
   * メインアコーディオンの初期化（ランチ/ディナー）
   * 排他制御：1つのみ開ける
   */
  function initMainAccordions() {
    const mainAccordions = document.querySelectorAll('.menu-accordion__header');
    
    mainAccordions.forEach(header => {
      header.addEventListener('click', function() {
        const targetId = this.getAttribute('data-target');
        const targetContent = document.getElementById(targetId);
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        
        // 他の全てのメインアコーディオンを閉じる（排他制御）
        mainAccordions.forEach(otherHeader => {
          if (otherHeader !== this) {
            const otherTargetId = otherHeader.getAttribute('data-target');
            const otherContent = document.getElementById(otherTargetId);
            
            otherHeader.setAttribute('aria-expanded', 'false');
            if (otherContent) {
              otherContent.classList.remove('is-open');
            }
          }
        });
        
        // 現在のアコーディオンの状態を切り替え
        if (isExpanded) {
          // 閉じる
          this.setAttribute('aria-expanded', 'false');
          if (targetContent) {
            targetContent.classList.remove('is-open');
          }
        } else {
          // 開く
          this.setAttribute('aria-expanded', 'true');
          if (targetContent) {
            targetContent.classList.add('is-open');
          }
        }
      });
    });
  }


  /**
   * キーボードアクセシビリティ対応
   */
  function initKeyboardSupport() {
    // アコーディオンヘッダーにキーボードサポートを追加
    const allAccordionHeaders = document.querySelectorAll('.menu-accordion__header');
    
    allAccordionHeaders.forEach(header => {
      header.addEventListener('keydown', function(e) {
        // EnterキーまたはSpaceキーでアコーディオンを切り替え
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });
    });
  }

  /**
   * 予約フォーム機能の初期化
   */
  function initReservationForm() {
    const form = document.getElementById('reservation-form');
    const dateInput = document.getElementById('date');
    
    if (!form) return;
    
    // 日付の最小値を今日に設定
    setMinDate();
    
    // フォーム送信イベント
    form.addEventListener('submit', handleFormSubmit);
    
    // リアルタイムバリデーション
    setupRealtimeValidation();
    
    // 日付変更時のバリデーション
    if (dateInput) {
      dateInput.addEventListener('change', validateDate);
    }
  }

  /**
   * 日付の最小値を今日に設定
   */
  function setMinDate() {
    const dateInput = document.getElementById('date');
    if (!dateInput) return;
    
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayString = `${year}-${month}-${day}`;
    
    dateInput.setAttribute('min', todayString);
  }

  /**
   * フォーム送信処理
   */
  function handleFormSubmit(e) {
    e.preventDefault();
    
    // バリデーション実行
    const isValid = validateForm();
    
    if (isValid) {
      showConfirmation();
    } else {
      // 最初のエラーフィールドにフォーカス
      const firstErrorField = document.querySelector('.form-input.is-invalid, .form-select.is-invalid');
      if (firstErrorField) {
        firstErrorField.focus();
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  /**
   * フォーム全体のバリデーション
   */
  function validateForm() {
    let isValid = true;
    
    // 必須フィールドのバリデーション
    const requiredFields = [
      { id: 'name', validator: validateName },
      { id: 'kana', validator: validateKana },
      { id: 'phone', validator: validatePhone },
      { id: 'email', validator: validateEmail },
      { id: 'date', validator: validateDate },
      { id: 'time', validator: validateTime },
      { id: 'guests', validator: validateGuests }
    ];
    
    requiredFields.forEach(field => {
      const fieldValid = field.validator();
      if (!fieldValid) {
        isValid = false;
      }
    });
    
    return isValid;
  }

  /**
   * リアルタイムバリデーションの設定
   */
  function setupRealtimeValidation() {
    const validators = {
      'name': validateName,
      'kana': validateKana,
      'phone': validatePhone,
      'email': validateEmail,
      'date': validateDate,
      'time': validateTime,
      'guests': validateGuests
    };
    
    Object.entries(validators).forEach(([fieldId, validator]) => {
      const field = document.getElementById(fieldId);
      if (field) {
        // blur時にバリデーション
        field.addEventListener('blur', validator);
        // input時にエラーをクリア（UX向上）
        field.addEventListener('input', () => {
          if (field.classList.contains('is-invalid')) {
            validator();
          }
        });
      }
    });
  }

  /**
   * 氏名のバリデーション
   */
  function validateName() {
    const field = document.getElementById('name');
    const value = field.value.trim();
    
    if (!value) {
      setFieldError(field, 'お名前を入力してください。');
      return false;
    }
    
    if (value.length > 50) {
      setFieldError(field, 'お名前は50文字以内で入力してください。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * フリガナのバリデーション
   */
  function validateKana() {
    const field = document.getElementById('kana');
    const value = field.value.trim();
    
    if (!value) {
      setFieldError(field, 'フリガナを入力してください。');
      return false;
    }
    
    // カタカナまたはひらがなのチェック
    const kanaRegex = /^[ァ-ヾひらがな\s]+$/;
    if (!kanaRegex.test(value)) {
      setFieldError(field, 'フリガナはひらがな・カタカナで入力してください。');
      return false;
    }
    
    if (value.length > 50) {
      setFieldError(field, 'フリガナは50文字以内で入力してください。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * 電話番号のバリデーション
   */
  function validatePhone() {
    const field = document.getElementById('phone');
    const value = field.value.trim();
    
    if (!value) {
      setFieldError(field, '電話番号を入力してください。');
      return false;
    }
    
    // 電話番号の形式チェック
    const phoneRegex = /^[\d\-\(\)\s]+$/;
    if (!phoneRegex.test(value)) {
      setFieldError(field, '正しい電話番号を入力してください。');
      return false;
    }
    
    // 数字のみを抽出して桁数チェック
    const numbersOnly = value.replace(/\D/g, '');
    if (numbersOnly.length < 10 || numbersOnly.length > 11) {
      setFieldError(field, '正しい電話番号を入力してください。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * メールアドレスのバリデーション
   */
  function validateEmail() {
    const field = document.getElementById('email');
    const value = field.value.trim();
    
    if (!value) {
      setFieldError(field, 'メールアドレスを入力してください。');
      return false;
    }
    
    // メールアドレスの形式チェック
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setFieldError(field, '正しいメールアドレスを入力してください。');
      return false;
    }
    
    if (value.length > 254) {
      setFieldError(field, 'メールアドレスが長すぎます。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * 日付のバリデーション
   */
  function validateDate() {
    const field = document.getElementById('date');
    const value = field.value;
    
    if (!value) {
      setFieldError(field, 'ご希望日を選択してください。');
      return false;
    }
    
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setFieldError(field, '本日以降の日付を選択してください。');
      return false;
    }
    
    // 月曜日（定休日）のチェック
    if (selectedDate.getDay() === 1) {
      setFieldError(field, '申し訳ございません。月曜日は定休日です。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * 時間のバリデーション
   */
  function validateTime() {
    const field = document.getElementById('time');
    const value = field.value;
    
    if (!value) {
      setFieldError(field, 'ご希望時間を選択してください。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * 人数のバリデーション
   */
  function validateGuests() {
    const field = document.getElementById('guests');
    const value = field.value;
    
    if (!value) {
      setFieldError(field, '人数を選択してください。');
      return false;
    }
    
    setFieldValid(field);
    return true;
  }

  /**
   * フィールドエラー表示
   */
  function setFieldError(field, message) {
    const errorElement = document.getElementById(field.id + '-error');
    
    field.classList.remove('is-valid');
    field.classList.add('is-invalid');
    
    if (errorElement) {
      errorElement.textContent = message;
    }
  }

  /**
   * フィールド有効表示
   */
  function setFieldValid(field) {
    const errorElement = document.getElementById(field.id + '-error');
    
    field.classList.remove('is-invalid');
    field.classList.add('is-valid');
    
    if (errorElement) {
      errorElement.textContent = '';
    }
  }

  /**
   * 確認画面表示
   */
  function showConfirmation() {
    const form = document.getElementById('reservation-form');
    const confirm = document.getElementById('reservation-confirm');
    
    // フォームデータを確認画面に反映
    populateConfirmation();
    
    // 画面切り替え
    form.style.display = 'none';
    confirm.style.display = 'block';
    
    // 確認画面の先頭にスクロール
    confirm.scrollIntoView({ behavior: 'smooth' });
  }

  /**
   * 確認画面にデータを設定
   */
  function populateConfirmation() {
    const formData = {
      name: document.getElementById('name').value.trim(),
      kana: document.getElementById('kana').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      email: document.getElementById('email').value.trim(),
      date: document.getElementById('date').value,
      time: document.getElementById('time').value,
      guests: document.getElementById('guests').value,
      requests: document.getElementById('requests').value.trim()
    };
    
    // 各項目を確認画面に反映
    document.getElementById('confirm-name').textContent = formData.name;
    document.getElementById('confirm-kana').textContent = formData.kana;
    document.getElementById('confirm-phone').textContent = formData.phone;
    document.getElementById('confirm-email').textContent = formData.email;
    document.getElementById('confirm-date').textContent = formatDate(formData.date);
    document.getElementById('confirm-time').textContent = formData.time;
    document.getElementById('confirm-guests').textContent = getGuestsLabel(formData.guests);
    
    // ご要望がある場合のみ表示
    const requestsItem = document.getElementById('confirm-requests-item');
    const requestsValue = document.getElementById('confirm-requests');
    
    if (formData.requests) {
      requestsValue.textContent = formData.requests;
      requestsItem.style.display = 'grid';
    } else {
      requestsItem.style.display = 'none';
    }
  }

  /**
   * 日付フォーマット
   */
  function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
    const weekday = weekdays[date.getDay()];
    
    return `${year}年${month}月${day}日（${weekday}）`;
  }

  /**
   * 人数ラベル取得
   */
  function getGuestsLabel(value) {
    const option = document.querySelector(`#guests option[value="${value}"]`);
    return option ? option.textContent : value;
  }

  // グローバル関数（HTMLから呼び出し用）
  
  /**
   * フォーム画面に戻る
   */
  window.showReservationForm = function() {
    const form = document.getElementById('reservation-form');
    const confirm = document.getElementById('reservation-confirm');
    
    form.style.display = 'block';
    confirm.style.display = 'none';
    
    // フォームの先頭にスクロール
    form.scrollIntoView({ behavior: 'smooth' });
  };

  /**
   * 予約を確定する（実際の送信は行わない）
   */
  window.submitReservation = function() {
    const confirm = document.getElementById('reservation-confirm');
    const success = document.getElementById('reservation-success');
    
    // 確認画面を非表示にして成功画面を表示
    confirm.style.display = 'none';
    success.style.display = 'block';
    
    // 成功画面の先頭にスクロール
    success.scrollIntoView({ behavior: 'smooth' });
  };

  /**
   * フォームをリセットして最初から
   */
  window.resetReservationForm = function() {
    const form = document.getElementById('reservation-form');
    const success = document.getElementById('reservation-success');
    
    // フォームをリセット
    form.reset();
    
    // バリデーション状態をクリア
    const allFields = form.querySelectorAll('.form-input, .form-select');
    allFields.forEach(field => {
      field.classList.remove('is-valid', 'is-invalid');
    });
    
    // エラーメッセージをクリア
    const errorElements = form.querySelectorAll('.form-error');
    errorElements.forEach(error => {
      error.textContent = '';
    });
    
    // 画面切り替え
    success.style.display = 'none';
    form.style.display = 'block';
    
    // フォームの先頭にスクロール
    form.scrollIntoView({ behavior: 'smooth' });
  };


  /**
   * メニューモーダル機能の初期化
   */
  function initMenuModal() {
    const modal = document.getElementById('menu-modal');
    const modalOverlay = document.querySelector('.menu-modal__overlay');
    const modalClose = document.querySelector('.menu-modal__close');
    const modalImage = document.getElementById('modal-image');
    const modalTitle = document.getElementById('modal-title');
    const modalPrice = document.getElementById('modal-price');
    
    if (!modal) return;
    
    // 詳細を持つメニューアイテムをクリックした時
    const detailedMenuItems = document.querySelectorAll('.menu-item--detailed');
    detailedMenuItems.forEach(item => {
      item.addEventListener('click', function() {
        try {
          const menuDetails = JSON.parse(this.dataset.menuDetails);
          const itemName = this.querySelector('.menu-item__name').textContent;
          const itemPrice = this.querySelector('.menu-item__price').textContent;
          
          // モーダルに情報を設定
          if (modalImage) {
            modalImage.src = menuDetails.image;
            modalImage.alt = itemName;
          }
          if (modalTitle) modalTitle.textContent = itemName;
          if (modalPrice) modalPrice.textContent = itemPrice;
          
          // モーダルを表示
          showModal();
        } catch (error) {
          console.error('メニュー詳細の読み込みに失敗しました:', error);
        }
      });
      
      // キーボードサポート
      item.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.click();
        }
      });
    });
    
    // モーダルを閉じるイベント
    if (modalClose) {
      modalClose.addEventListener('click', hideModal);
      modalClose.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          hideModal();
        }
      });
    }
    
    if (modalOverlay) {
      modalOverlay.addEventListener('click', hideModal);
    }
    
    // Escapeキーでモーダルを閉じる
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && modal.style.display === 'block') {
        hideModal();
      }
    });
    
    /**
     * モーダルを表示
     */
    function showModal() {
      modal.style.display = 'block';
      document.body.style.overflow = 'hidden'; // 背景スクロール防止
      
      // アクセシビリティ: フォーカストラップ
      setTimeout(() => {
        if (modalClose) {
          modalClose.focus();
        }
      }, 100);
    }
    
    /**
     * モーダルを非表示
     */
    function hideModal() {
      modal.style.display = 'none';
      document.body.style.overflow = ''; // スクロール復元
    }
  }

  /**
   * パフォーマンス監視
   */
  function initPerformanceMonitoring() {
    // Core Web Vitalsの監視（開発用）
    if (typeof PerformanceObserver !== 'undefined') {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            // LCP (Largest Contentful Paint)
            if (entry.entryType === 'largest-contentful-paint') {
              console.log('LCP:', entry.startTime);
            }
            // CLS (Cumulative Layout Shift)
            if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
              console.log('CLS:', entry.value);
            }
          }
        });
        
        observer.observe({ entryTypes: ['largest-contentful-paint', 'layout-shift'] });
      } catch (error) {
        console.log('Performance monitoring not supported');
      }
    }
  }

  // 初期化処理の実行
  try {
    initHamburgerMenu();
    initHeaderScrollControl();
    initSmoothScroll();
    initResponsiveHandling();
    initHeroSlideshow();
    initScrollAnimations();
    initEnhancedLazyLoading();
    initPerformanceMonitoring();
    
    // メニューページの場合はアコーディオンとモーダルを初期化
    if (document.querySelector('.menu-accordion') || document.querySelector('.menu-category')) {
      initMenuAccordions();
      initKeyboardSupport();
      initMenuModal();
    }
    
    // 予約ページの場合はフォーム機能を初期化
    if (document.querySelector('.reservation-form')) {
      initReservationForm();
    }
  } catch (error) {
    handleError(error, 'initialization');
  }
});