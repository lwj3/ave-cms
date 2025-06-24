<template>
  <div class="home-container">
    <img v-if="locale === 'zh-cn'" class="w-100%" src="../assets/images/v4/top-cn.png" alt="" srcset=""
      style="z-index: 998;">
    <img v-else src="../assets/images/v4/top-en.png" alt="" srcset="" style="z-index: 998;">
    <div class="mt--33.5px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t1-cn.svg" alt=""
            srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t1-en.svg" alt="" srcset="">
      <!-- <div class="p-10px w-part part1">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t1-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 157.6px;height: auto;" src="../assets/images/v4/t1-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="text-14px lh-30px fw-300 color-#fff" style="">
            <div>{{ $t('startTime') }}: 2025/05/19 10:00:00 (UTC+8)</div>
            <div>{{ $t('endTime') }}: 2025/05/23 23:59:59 (UTC+8)</div>
          </div>
        </div>
      </div> -->
      <!-- <div class="count-down-box mt-16px">
        <img src="../assets/images/v2/t_l.svg" class="w-16px t_l" alt="" srcset="">
        <img src="../assets/images/v2/t_r.svg" class="w-16px t_r" alt="" srcset="">
        <img src="../assets/images/v2/b_l.svg" class="w-16px b_l" alt="" srcset="">
        <img src="../assets/images/v2/b_r.svg" class="w-16px b_r" alt="" srcset="">
        <van-count-down :time="time" @finish="countDownFinish">
          <template #default="timeData">
            <div class="flex items-start justify-center text-center color-#fff font-500 text-24px">
              <div>
                <span class="min-w-58px min-h-75px flex items-center justify-center rounded-5px color-#000515 font-800" style="background-color: #22DEAC;">{{ (timeData.days < 10) ? 0 : '' }}{{ timeData.days }}</span>
                <span class="text-12px mt-3px" style="color: #fff">{{ $t('days') }}</span>
              </div>
              <span class="pl-10px pr-10px min-h-75px flex items-center">:</span>
              <div>
                <span class="min-w-58px min-h-75px flex items-center justify-center rounded-5px color-#000515 font-800" style="background-color: #22DEAC;">{{ (timeData.hours < 10) ? 0 : '' }}{{ timeData.hours }}</span>
                <span class="text-12px mt-3px" style="color: #fff">{{ $t('hours') }}</span>
              </div>
              <span class="pl-10px pr-10px min-h-75px flex items-center">:</span>
              <div>
                <span class="min-w-58px min-h-75px flex items-center justify-center rounded-5px color-#000515 font-800"  style="background-color: #22DEAC;">{{ (timeData.minutes < 10) ? 0 : '' }}{{ timeData.minutes }}</span>
                <span class="text-12px mt-3px" style="color: #fff">{{ $t('minutes') }}</span>
              </div>
              <span class="pl-10px pr-10px min-h-75px flex items-center">:</span>
              <div>
                <span class="min-w-58px min-h-75px flex items-center justify-center rounded-5px color-#000515 font-800" style="background-color: #22DEAC;">{{ (timeData.seconds < 10) ? 0 : '' }}{{ timeData.seconds }}</span>
                <span class="text-12px mt-3px" style="color: #fff">{{ $t('seconds') }}</span>
              </div>
            </div>
          </template>
</van-count-down>
</div> -->
      <!-- <div class="t2 mt-45px text-28px font-800 mb-10px min-h-66px flex items-center justify-center" :class="{'important-text-18px': locale === 'en'}">
        <span class="mt-10px">{{ $t('swapRewards') }}</span>
      </div> -->
      <!-- <div class="mt-35px mb-15px">
        <img v-if="locale === 'zh-cn'" class="w-100%" src="../assets/images/v2/t11_cn.svg" alt="" srcset="">
        <img v-else class="w-100%" src="../assets/images/v2/t11_en.svg" alt="" srcset="">
      </div>
      <div class="box-border flex">
        <img src="../assets/images/v2/t_l.svg" class="w-16px t_l" alt="" srcset="">
        <img src="../assets/images/v2/t_r.svg" class="w-16px t_r" alt="" srcset="">
        <img src="../assets/images/v2/b_l.svg" class="w-16px b_l" alt="" srcset="">
        <img src="../assets/images/v2/b_r.svg" class="w-16px b_r" alt="" srcset="">
        <div class="flex-1 bg-#fff p-10px">
          <img v-if="locale === 'zh-cn'" src="../assets/images/v2/bg1-cn.png" class="w-100%" alt="" srcset="">
          <img v-else src="../assets/images/v2/bg1-en.png" class="w-100%" alt="" srcset="">
          <div class="flex items-start">
            <div class="w-50% bg-#22DEAC text-16px text-center b-r-5px b-t-5px b-color-#fff font-800 pt-5px pb-5px h-32px flex items-center justify-center">{{ $t('l1', {n: 1}) }}</div>
            <img src="../assets/images/v2/r1_1.png" class="w-50% mt--40px" alt="" srcset="">
          </div>
          <ul class="text-13px color-#000 lh-17px mt-20px">
            <li class="flex items-baseline">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/1.svg" alt="" srcset="">
              <span>{{ $t('p1') }}</span>
            </li>
            <li class="flex items-baseline mt-15px">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/2.svg" alt="" srcset="">
              <span>{{ $t('p2') }}</span>
            </li>
            <li class="flex items-baseline mt-15px">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/3.svg" alt="" srcset="">
              <span>{{ $t('p3') }}</span>
            </li>
          </ul>

        </div>
        <div class="flex-1 bg-#22DEAC p-10px">
          <img v-if="locale === 'zh-cn'" src="../assets/images/v2/bg2-cn.png" class="w-100%" alt="" srcset="">
          <img v-else src="../assets/images/v2/bg2-en.png" class="w-100%" alt="" srcset="">
          <div class="flex items-start">
            <div class="bg-#000515 color-#22DEAC text-16px text-center font-800 pt-5px pb-5px p-20px relative z-1 h-32px flex items-center justify-center">{{ $t('l1', {n: '2-10'}) }}</div>
          </div>
          <ul class="text-13px color-#000 lh-17px mt-20px">
            <li class="flex items-baseline">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/1.svg" alt="" srcset="">
              <span>{{ $t('p4') }}</span>
            </li>
            <li class="flex items-baseline mt-15px">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/2.svg" alt="" srcset="">
              <span>{{ $t('p6') }}</span>
            </li>
            <li class="flex items-baseline mt-15px">
              <img class="mr-5px h-14px translate-y-2px" src="../assets/images/v2/3.svg" alt="" srcset="">
              <span>{{ $t('p3') }}</span>
            </li>
          </ul>
        </div>
      </div> -->
      <!-- <div class="t3 mt-45px text-28px font-800 mb-10px min-h-66px flex items-center justify-center" :class="{'important-text-18px': locale === 'en'}">
        <span class="mt-10px">{{ $t('swapRank') }}</span>
      </div> -->


      <!-- <div class="flex items-center justify-center mt-35px mb-25px">
        <div class="flex items-center text-20px font-700 bg-#22DEAC p-9px pl-15px pr-15px" :class="{'important-text-18px': locale === 'en'}">
          <img src="../assets/images/v2/t5.svg" class="h-21px mr-5px" alt="" srcset="">
          <span>{{ $t('entryMethod') }}</span>
        </div>
      </div>
      <div class="text-14px">
        <div class="font-600 color-#22DEAC mb-8px">{{ $t('r1') }}</div>
        <div class="color-#fff lh-20px font-300">{{ $t('r11') }}</div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r2') }}</div>
        <div class="color-#fff lh-20px font-300">{{ $t('r21') }}</div>
      </div>

      <div class="flex items-center justify-center mt-35px mb-25px">
        <div class="flex items-center text-20px font-700 bg-#22DEAC p-9px pl-15px pr-15px" :class="{'important-text-18px': locale === 'en'}">
          <img src="../assets/images/v2/t6.svg" class="h-21px mr-5px" alt="" srcset="">
          <span>{{ $t('joinRule') }}</span>
        </div>
      </div>
      <div class="text-14px">
        <div class="font-600 color-#22DEAC mb-8px">{{ $t('r3') }}</div>
        <div class="color-#fff lh-20px font-300">{{ $t('r31') }}</div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r4') }}</div>
        <div class="color-#fff lh-20px font-300 mt-8px">
          <div>{{ $t('r41') }}</div>
          <div class="mt-8px">{{ $t('r42') }}</div>
          <div class="mt-8px">{{ $t('r43') }}</div>
        </div>
      </div>

      <div class="flex items-center justify-center mt-35px mb-25px">
        <div class="flex items-center text-20px font-700 bg-#22DEAC p-9px pl-15px pr-15px" :class="{'important-text-18px': locale === 'en'}">
          <img src="../assets/images/v2/t7.svg" class="h-21px mr-5px" alt="" srcset="">
          <span>{{ $t('indexRules') }}</span>
        </div>
      </div>
      <div class="text-14px">
        <div class="font-600 color-#22DEAC mb-8px">{{ $t('r5') }}</div>
        <div class="color-#fff lh-20px font-300">{{ $t('r51') }}</div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r6') }}</div>
        <div class="color-#fff lh-20px font-300">
          <div>{{ $t('r61') }}</div>
          <div class="mt-8px">{{ $t('r62') }}</div>
        </div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r7') }}</div>
        <div class="color-#fff lh-20px font-300">
          <div>{{ $t('r71') }}</div>
          <div class="mt-8px">{{ $t('r72') }}</div>
        </div>
      </div>

      <div class="flex items-center justify-center mt-35px mb-25px">
        <div class="flex items-center text-20px font-700 bg-#22DEAC p-9px pl-15px pr-15px" :class="{'important-text-18px': locale === 'en'}">
          <img src="../assets/images/v2/t8.svg" class="h-21px mr-5px" alt="" srcset="">
          <span>{{ $t('note') }}</span>
        </div>
      </div>
      <div class="text-14px">
        <div class="font-600 color-#22DEAC mb-8px">{{ $t('r8') }}</div>
        <div class="color-#fff lh-20px font-300">{{ $t('r81') }}</div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r9') }}</div>
        <div class="color-#fff lh-20px font-300">
          {{ $t('r91') }}
        </div>
        <div class="font-600 color-#22DEAC mb-8px mt-40px">{{ $t('r10') }}</div>
        <div class="color-#fff lh-20px font-300">
        {{ $t('r101') }}
        </div>
      </div>

      <div class="flex justify-between mt-50px">
        <img class="h-10px" src="../assets/images/v2/a.svg" alt="" srcset="">
        <img class="h-10px" src="../assets/images/v2/t4.svg" alt="" srcset="">
      </div>
      <div class="flex justify-between items-end mt-5px">
        <span class="color-#22DEAC text-28px font-600" :class="{'important-text-26px': locale === 'en'}">{{ $t('b1') }}</span>
        <span class="color-#fff text-14px font-400 text-right max-w-50%">{{ $t('d2') }}</span>
      </div>
      <div class="flex justify-around items-start mt-36px">
        <a href="https://x.com/aveai_info"  target="_blank">
          <img class="w-56px" src="../assets/images/v2/x.svg" alt="" srcset="">
        </a>
        <a :href="locale?.includes('zh') ? 'https://t.me/ave_community_cn' : 'https://t.me/aveai_english'" target="_blank">
          <img class="w-56px" src="../assets/images/v2/tg.svg" alt="" srcset="">
        </a>

      </div>
      <div class="flex items-center justify-center mt-40px text-12px font-400">
        <span class="color-#22DEAC mr-5px">{{ $t('contactEmail') }}</span>
        <a class="color-#fff" target="_blank" href="mailto:ethan@ave.ai">ethan@ave.ai</a>
      </div>
      <div class="text-center mt-35px">
        <img class="w-30px" src="../assets/images/v2/b.svg" alt="" srcset="">
      </div> -->
    </div>
    <div class="mt-42px pl-20px pr-20px relative" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);overflow: hidden;">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t2-cn.svg" alt=""
            srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t2-en.svg" alt="" srcset="">
      <!-- <div class="absolute w-100%" style="left:0px; bottom: 0px;padding: 0 calc(24% / 375 * 100);"
            :style="{ height: locale === 'zh-cn' ? 'calc(64% * 100 / 785)' : 'calc(45% * 100 / 1112)' }"
          >
        <template v-if="locale === 'zh-cn'">
          <div class="flex flex-col">
            <a class="color-#fff" target="_blank" href="mailto:amber@ave.ai" style="display: block; margin-left: calc(200% * 100 / 375); width: calc(93% * 100 / 375);height:calc(20% * 100 / 64);padding-top: calc(25% * 100 / 375);  "></a>
            <a class="color-#fff" target="_blank" href="mailto:eva@ave.ai " style="display: block; margin-left: calc(24% * 100 / 375); padding-top: calc(25% * 100 / 375);height:calc(20% * 100 / 64);width: calc(68% * 100 / 375);"></a>
          </div>
        </template>
        <template v-else>
          <div class="flex">
            <a class="color-#fff" target="_blank" href="mailto:amber@ave.ai" style="display: inline-block; margin-left: calc(25% * 100 / 375);  width: calc(93% * 100 / 375); "></a>
           <a class="color-#fff" target="_blank" href="mailto:eva@ave.ai " style="display: inline-block; padding: calc(14% * 100 / 375) 0;width: calc(93% * 100 / 375); "></a>
          </div>
        </template>
      </div> -->
      <!-- <div class="p-10px w-part part2">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t2-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 215.92px;height: auto;" src="../assets/images/v4/t2-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff" style="">
            <div
              :class="['fw-800', 'text-18px', 'lh-none', 'color-#FF782F', locale === 'zh-cn' ? 'mb-12px' : 'mb-20px']"
              v-html="$t('p2t1')">
            </div>
            <div class="lh-24px font-400 text-14px mb-35px">
              <div class="mb-30px" v-html="$t('p2p1')"></div>
              <div v-if="locale === 'zh-cn'" class="mb-30px">{{ $t('p2p2') }}</div>
              <div class="pl-20px">
                <ul style="list-style: disc;">
                  <li>{{ $t('p2li1') }}</li>
                  <li>{{ $t('p2li2') }}</li>
                  <li>{{ $t('p2li3') }}</li>
                  <li>{{ $t('p2li4') }}</li>
                </ul>
              </div>
            </div>
            <div :class="['fw-800', 'text-18px', 'lh-none', 'color-#FF782F', 'mb-12px', 'pl-6px']">
              {{ $t('p2t2') }}
            </div>
            <div class="lh-24px font-400 text-12px pl-6px mr--10px">
              <div class="font-600 text-12px">
                <div class="color-#FF782F">{{ $t('p2p31') }}<span class="color-#fff">{{ $t('p2p32') }}</span></div>
              </div>
              <div class="font-400 color-#FF782F">{{ $t('p2p33') }}</div>
              <div class="font-400">{{ $t('p2p34') }}</div>
              <div class="font-400 color-#FF782F">{{ $t('p2p35') }}</div>
              <div class="font-400 " v-html="$t('p2p351', { n: '@metyacom' })"></div>
              <div class="font-400 ">{{ $t('p2p352') }}<a target="_blank" style='text-decoration:underline'
                  href="https://t.me/metya_official">https://t.me/metya_official</a></div>
              <div class="font-400 ">{{ $t('p2p353') }}<a style='text-decoration:underline' target="_blank"
                  href="https://t.me/aveai_official">https://t.me/aveai_official</a></div>
              <div class="font-400 mb-30px">{{ $t('p2p354') }}<a target="_blank" style='text-decoration:underline'
                  href="https://ave.ai/download">https://ave.ai/download</a></div>
              <div class="font-400 color-#FF782F" v-html="$t('p2p36')"></div>
            </div>
          </div>
        </div>
      </div> -->
    </div>
    <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <div class="p-10px w-part part3">
        <div class="t lh-none w-100%">
          <img v-if="locale === 'zh-cn'" style="width: calc(137% / 335 * 100);height: auto;" src="../assets/images/v4/t3-cn.svg" alt=""
            srcset="">
          <img v-else style="width: calc(190% / 335 * 100);height: auto;" src="../assets/images/v4/t3-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <template v-if="rankList?.results?.length > 0">
            <div class="box-border flex flex-col items-center w-100%">
              <table v-if="(rankList?.results?.slice?.(0) || [])?.length > 0" class="rank-list w-100%">
                <thead class="text-12px font-400" :class="{ 'important-text-10px': locale === 'en' }">
                  <tr>
                    <th>{{ $t('ranking') }}</th>
                    <th>{{ $t('walletAddress') }}</th>
                    <th>{{ $t('totalVolume') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in (rankList?.results?.slice?.(0) || [])" :key="index">
                    <td>
                      <div class="index">
                        {{ index + 1 }}
                      </div>
                    </td>
                    <td class="min-w-125px">
                      <div class="flex items-center">
                        <img class="h-32px w-32px rounded-50% border-1px border-color-#CFCFDB mr-5px"
                          :src="formatIcon(item?.logo_url || '', item?.chain, item?.symbol)" alt="" srcset="">
                        <span>{{ handleWalletAddress(item?.creator_address || '') }}</span>
                      </div>
                    </td>
                    <td class="font-500">
                      <span v-if="isShowVolume">{{ formatNumber2(item?.total_tx_volume || 0, 1, 4, 1000) }}U</span>
                      <img v-else class="h-18px" src="../assets/images/v4/x-d.svg" alt="" srcset="">
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
        </div>
      </div>
    </div>
    <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t4-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t4-en.svg" alt="" srcset="">
      <!-- <div class="p-10px w-part part4">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t4-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 223.95px;height: auto;" src="../assets/images/v4/t4-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff" style="">
            <div :class="['fw-300', 'text-12px', 'lh-30px', locale === 'zh-cn' ? '' : 'mb--9px']" v-html="$t('p4p1')">
            </div>
          </div>
        </div>
      </div> -->
    </div>
     <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t5-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t5-en.svg" alt="" srcset="">
    </div>
     <div class="mt-42px pl-20px pr-20px relative" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t51-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t51-en.svg" alt="" srcset="">
      <div class="absolute w-100%" style="left:0px; bottom: 0px;padding: 0 calc(20% / 375 * 100);"
            :style="{ height: locale === 'zh-cn' ? 'calc(70% * 100 / 217)' : 'calc(70% * 100 / 306)' }"
          >
        <template v-if="locale === 'zh-cn'">
          <div class="flex flex-col">
            <a class="color-#fff" target="_blank" href="https://twitter.com/aveai_info" style="display: block; margin-left: calc(20% * 100 / 375); width: calc(83% * 100 / 375);height:calc(20% * 100 / 64);padding-top: calc(25% * 100 / 375);  "></a>
          </div>
        </template>
        <template v-else>
          <div class="flex">
           <a class="color-#fff" target="_blank" href="https://twitter.com/aveai_info" style="display: block; margin-left: calc(266% * 100 / 375); width: calc(83% * 100 / 375);height:calc(20% * 100 / 64);padding-top: calc(25% * 100 / 375);  "></a>
          </div>
        </template>
      </div>
    </div>
    <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t6-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t6-en.svg" alt="" srcset="">
      <!-- <div class="p-10px w-part part5">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t6-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 205.83px;height: auto;" src="../assets/images/v4/t6-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff" style="">
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F']" v-html="$t('p5t1')">
            </div>
            <div v-if="locale === 'zh-cn'" :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p5p1')"></div>
            <ul v-else class="">
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p5p1')"></li>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p5p12')"></li>
            </ul>
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F', 'mt-30px']" v-html="$t('p5t2')">
            </div>
            <ul>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p5p2')"></li>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p5p22')"></li>
            </ul>
          </div>
        </div>
      </div> -->
    </div>
    <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t7-cn.svg" alt=""
        srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t7-en.svg" alt="" srcset="">
      <!-- <div class="p-10px w-part part6">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t7-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 170.053px;height: auto;" src="../assets/images/v4/t7-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff" style="">
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F']" v-html="$t('p6t1')">
            </div>
            <div :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p6p1')"></div>
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F', 'mt-30px']" v-html="$t('p6t2')">
            </div>
            <ul>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p6p2')"></li>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p6p22')"></li>
            </ul>
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F', 'mt-30px']" v-html="$t('p6t3')">
            </div>
            <ul>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p6p3')"></li>
              <li :class="['fw-300', 'text-12px', 'lh-30px']" v-html="$t('p6p32')"></li>
            </ul>
          </div>
        </div>
      </div> -->
    </div>
    <!-- <div class="mt-42px pl-20px pr-20px" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t5-cn.svg" alt=""
          srcset="">
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t5-en.svg" alt="" srcset="">
      <div class="p-10px w-part part7">
        <div class="t lh-none">
          <img v-if="locale === 'zh-cn'" style="width: calc(100vw - 40px);height: auto;" src="../assets/images/v4/t5-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 190.52px;height: auto;" src="../assets/images/v4/t5-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff" style="">
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F']" v-html="$t('p7t1')"></div>
            <div :class="['fw-300', 'text-12px', 'lh-30px', 'mb-30px']" v-html="$t('p7p1')"></div>
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F']" v-html="$t('p7t2')"></div>
            <div :class="['fw-300', 'text-12px', 'lh-30px', 'mb-30px']" v-html="$t('p7p2')"></div>
            <div :class="['fw-700', 'text-18px', 'lh-30px', 'color-#FF782F']" v-html="$t('p7t3')"></div>
            <div :class="['fw-300', 'text-12px', 'lh-30px', 'mb-30px']" v-html="$t('p7p3')"></div>
          </div>
        </div>
      </div>
    </div> -->
    <div class="mt-42px pl-20px pr-20px relative" style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" style="width: 100%;height: auto;" src="../assets/images/v4/t8-cn.svg" alt=""
            srcset=""/>
      <img v-else style="width: 100%;height: auto;" src="../assets/images/v4/t8-en.svg" alt="" srcset="">
      <div style="position: absolute;width: 100%;height: calc(138% * 100 / 235);padding: 0 calc(51% / 375 * 100); bottom: 0px;left: 0px; display: flex; gap: calc(65% * 100 / 273);" class="flex">
        <div class='flex w-100%' style="gap: calc(24% * 100 / 104);">
          <div onclick="window.open('https://x.com/aveai_info')" class="flex-1" style="cursor: pointer; height: calc(40% * 100 / 138); width: calc(40% * 100 / 375);" />
          <div onclick="window.open('https://t.me/aveaicommunity100')"  class="flex-1" style="cursor: pointer; height: calc(40% * 100 / 138); width: calc(40% * 100 / 375);" />
        </div>
        <div class='flex w-100%' style="gap: calc(24% * 100 / 104);">
          <div onclick="window.open('https://x.com/astros_ag')"  class="flex-1" style="cursor: pointer; height: calc(40% * 100 / 138); width: calc(40% * 100 / 375);" />
          <div onclick="window.open('https://t.me/navi_protocol')"  class="flex-1" style="cursor: pointer; height: calc(40% * 100 / 138); width: calc(40% * 100 / 375);" />
        </div>
      </div>
      <!-- <div class="p-10px w-part part8">
        <div class="t lh-none w-100%">
          <img v-if="locale === 'zh-cn'" style="width: 30.4%;height: auto;" src="../assets/images/v4/t8-cn.svg" alt=""
            srcset="">
          <img v-else style="width: 35.733%;height: auto;" src="../assets/images/v4/t8-en.svg" alt="" srcset="">
        </div>
        <div class="flex item s-center justify-between lh-none">
          <div class="color-#fff flex" style="gap: calc(65% * 100 / 375);">
            <div class='flex justify-center items-center flex-col' style="gap: calc(30% * 100 / 375);">
              <div :class="['fw-700', 'color-#FF782F']" style="font-size: 0.48rem; line-height: 0.8rem;">AVE.ai:</div>
              <div class='flex items-center' style="gap: calc(24% * 100 / 375)">
                <img src="../assets/images/v3/avex.svg" alt="" style="width: calc(40% * 100 / 375);height: calc(40% * 100 / 375);"
                  onclick="window.open('https://x.com/aveai_info')">
                <img src="../assets/images/v3/avetg.svg" alt="" style="width: calc(40% * 100 / 375);height: calc(40% * 100 / 375);"
                  onclick="window.open('https://t.me/aveaicommunity100')">
              </div>
            </div>
            <div class='flex justify-center items-center flex-col' style="gap: calc(30% * 100 / 375);">
              <div :class="['fw-700', 'color-#FF782F']" style="font-size: 0.48rem; line-height: 0.8rem;">Navi:</div>
              <div class='flex gap-24px items-center'>
                <img src="../assets/images/v4/metyax.svg" alt="" style="width: calc(40% * 100 / 375);height: calc(40% * 100 / 375);"
                  onclick="window.open('https://x.com/metyacom')">
                <img src="../assets/images/v4/metyatg.svg" alt="" style="width: calc(40% * 100 / 375);height: calc(40% * 100 / 375);"
                  onclick="window.open('https://t.me/metya_official')">
              </div>
            </div>
          </div>
        </div>
        <div class="color-#FF782F fw-400 text-12px lh-none mt-42px text-center">{{ $t('p8') }}<span
            class="color-#fff">sephana@ave.ai</span></div>
      </div> -->
    </div>
    <div class='mt-21px pb-40px  pl-20px pr-20px' style="padding-left: calc(20% / 375 * 100);padding-right: calc(20% / 375 * 100);">
      <img v-if="locale === 'zh-cn'" src="../assets/images/v4/footer-cn.svg" alt="" style="width: 100%;height: auto;">
      <img v-else src="../assets/images/v4/footer-en.svg" alt="" style="width: 100%;height: auto;">
    </div>
  </div>
  <template v-if="isShowJoinBtn">
    <div class="footer-box flex justify-center">
      <van-button @click.stop="_join" color="#FF782F" block size="large"
        style="color:#000515;font-weight: 600;max-width: 500px;">{{ $t('joinNow') }}</van-button>
    </div>
    <div class="h-86px"></div>
  </template>

</template>

<script setup lang='ts'>
import { useValidateStore } from '~/stores'
import { getRank2 } from '~/api'
import { formatDefaultIcon, formatNumber2 } from '~/utils/utils'
import { useI18n } from 'vue-i18n'
import CallApp from 'callapp-lib'
let { locale } = useI18n()


// 开始时间：2025-3-22 0:00（UTC+8）
// 结束时间：2025-3-31 23:59（UTC+8)

let d0 = new Date('2025-03-22T00:00:00+08:00').getTime()
let d1 = new Date('2025-03-31T23:59:59+08:00').getTime()
let time = computed(() => {
  let now = Date.now()
  if (now <= d0) {
    return d0 - now
  } else if (now <= d1) {
    return d1 - now
  } else {
    return 0
  }
})

let isShowVolume = ref(true)

function countDownFinish() {
  if (Date.now() < d1 + 1000) {
    useValidateStore().routeKey++
  }
}


function formatIcon(logo: string, chain: string, symbol: string) {
  if (logo) {
    return 'https://www.iconaves.com/' + logo
  }
  return formatDefaultIcon(chain, symbol)
}

function handleWalletAddress(address: string) {
  return address ? address?.slice(0, 6) + '...' + address?.slice(-4) : ''
}

let userAgent = window.navigator.userAgent
let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
let isShowJoinBtn = isMobile && !(/Ave\.ai/i.test(userAgent)) || !isMobile
function _join() {
  let userAgent = window.navigator.userAgent
  window.open('https://suivision.xyz/coin/0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX')
  // 如果是 pc
  // let isMobile = /mobile|phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone/i.test(userAgent)
  // if (!isMobile) {
  //   window.open('https://ave.ai/token/0xa5b000d453143b357dba63f4ee83f2f6fda832b8-bsc')
  //   return
  // }
  // if (!(/Ave\.ai/i.test(userAgent))) {
  //   openApp()
  //   return
  // }
}

function openApp() {
  // 如果是 ios
  let isIos = /iPhone|iPad|iPod|iOS/i.test(userAgent)
  if (isIos) {
    window.open('https://m.ave.ai/token/0xa5b000d453143b357dba63f4ee83f2f6fda832b8-bsc')
  }
  const option = {
    scheme: {
      protocol: 'ave'
    },
    appstore: 'https://apps.apple.com/us/app/memetracker/id6741381461',
    yingyongbao: 'https://ossaveai.com/oss/app/ave.ai.apk',
    fallback: new RegExp('iPhone|iPad|iPod', 'i').test(navigator.userAgent)
      ? 'https://apps.apple.com/us/app/memetracker/id6741381461'
      : 'https://ossaveai.com/oss/app/ave.ai.apk',
    timeout: 2000
  }
  const lib = new CallApp(option)
  lib.open({
    path: 'openapp',
    // param: { url: 'https://swap.ave.ai?uc=1' }
  })
}


let rankList = ref({
  start_time: '',
  end_time: '',
  results: []
} as Awaited<ReturnType<typeof getRank2>>)


function _getRank() {
  getRank2().then(res => {
    rankList.value = res
    console.log(rankList.value)
  })
}

function init() {
  _getRank()
}

onMounted(() => {
  init()
})

</script>
<style>
#app {
  background: #121212;
}
</style>
<style scoped lang="scss">
.w-part {
  position: relative;
  border-radius: 12px;
  border: 2px solid rgba(71, 76, 37, 1);

  .t {
    position: absolute;
    left: -1px;
    top: -12px;
    z-index: 1;
  }

  &.part1 {
    padding: 42.28px 0px 19.72px 32.87px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part2 {
    padding: 50px 24px 21px 16px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part3 {
    padding: 46px calc(15% * 100 / 335) 51px calc(15% * 100 / 335);
    background: linear-gradient(183.14deg, rgba(0, 0, 0, 0.8) 2.6%, rgba(255, 120, 47, 0.8) 138.63%);
    border: 1px solid #FF782F66;
  }

  &.part4 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part5 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part6 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part7 {
    padding: 42px 20px 21px 20px;
    background: linear-gradient(180deg, #000000 0%, #2C2D14 108.22%);
  }

  &.part8 {
    padding: calc(46% * 100 / 375) calc(31% * 100 / 375) calc(38% * 100 / 375) calc(31% * 100 / 375);
    background:linear-gradient(180.17deg, #000000 0.15%, #00221D 67.2%);
    border: 1px solid #FF782F33
  }
}

.home-container {
  position: relative;
  max-width: 500px;
  margin: 0 auto;
  background: #000000;
  // background-image: url('../assets/images/v2/bg.png');
  // background-size: 100% auto;
  // background-repeat: no-repeat;
  // background-position: top center;
  min-height: 100vh;

  // padding: 30px 20px;
  .t0 {
    display: flex;
    justify-items: center;
    justify-content: center;
    // border: 8px solid #22DEAC;
    color: #000000;
    line-height: 1;

    >div {
      background: #22DEAC;
      padding: 8px;
      border-radius: 10px;
      margin: 10px 0;
      // text-shadow: 0 0 8px #22DEAC;
      // background-clip: text;
      // color: transparent;

    }
  }

  .rewards-container {
    transform: skew(-10deg) rotate(-3deg);

    img {
      transform: skew(10deg) rotate(3deg) translateY(-8px);
    }
  }

  .rewards-list {
    background: #22DEAC;
    font-size: 14px;
    font-weight: 400;
    color: #000515;
    padding: 3px 20px 3px 28px;
    line-height: 1.5;

    li {
      transform: skew(10deg);
    }
  }

  .t1 {
    // margin-top: calc(100% * 1.872 - 190px);
  }

  .box-border {
    /* border: 1px solid #22DEAC; */
    position: relative;
    /* padding: 30px 12px 20px; */

    img {
      &.t_l {
        position: absolute;
        top: 0;
        left: 0;
      }

      &.t_r {
        position: absolute;
        top: 0;
        right: 0;
      }

      &.b_l {
        position: absolute;
        bottom: 0;
        left: 0;
      }

      &.b_r {
        position: absolute;
        bottom: 0;
        right: 0;
      }
    }
  }

  .count-down-box {
    border: 1px solid #22DEAC;
    position: relative;
    padding: 30px 12px 20px;

    img {
      position: absolute;

      &.t_l {
        top: 0;
        left: 0;
      }

      &.t_r {
        top: 0;
        right: 0;
      }

      &.b_l {
        bottom: 0;
        left: 0;
      }

      &.b_r {
        bottom: 0;
        right: 0;
      }
    }
  }

  .t2 {
    background-image: url('../assets/images/v2/t2.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: bottom center;
    color: #000515;
    padding: 8px 0 15px;
    text-align: center;
  }

  .t3 {
    background-image: url('../assets/images/v2/t3.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: bottom center;
    color: #000515;
    padding: 16px 0 9px;
    text-align: center;
  }

  .bg-rank-1 {
    margin-top: -20px;
    text-align: center;
    width: 100%;
    background-image: url('../assets/images/v2/b1.svg');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: top center;
    padding: 55px 11px 10px;
  }

  .rank-list {
    border-collapse: collapse;
    font-weight: 400;
    border: none;
    /* border-color: #22DEAC; */

    th,
    td {
      padding: 5px 1px;
      padding-left: 0;
      margin: 0;
      border: none;
      text-align: center;
      &:first-child{
        text-align: left;
        width: calc(60% / 305 * 100);
        padding-left: calc(20% / 305 * 100);
      }
      &:last-child {
        text-align: right;
        padding-right: calc(20% / 305 * 100);
      }
    }

    th {
      color: #000000;
      font-weight: 400;
      font-size: 12px;
      background-color: #FF782F;
      height: 30px;
    }

    td {
      font-size: 13px;
      padding-top: 8px;
      padding-bottom: 8px;
      padding-left: 0;
      padding-right: calc(8% / 305 * 100);
      min-height: 48px;
      color: #fff;
    }
    tr{
      display: table;
      width: 100%;
      table-layout: fixed;
    }
    tbody {
      max-height: 480px;
      overflow-y: auto;
      display: block;
      tr {
        .index {
          display: inline-flex;
          color: #080803;
          font-size: 14px;
          border-radius: 50%;
          height: 18px;
          width: 18px;
          align-items: center;
          justify-content: center;
          background-color: #FF782F;
        }

        &:nth-child(2n) {
          td {
            background: #FF782F0D;
            .index {
              /* background-color: #fff; */
            }
          }
        }

        &:nth-child(2n - 1) {
          td {
            background: #FF782F33;
            .index {
              /* background-color: #22DEAC; */
            }
          }
        }
      }
    }

  }
}

.footer-box {
  margin: 0 auto;
  background: #000;
  position: fixed;
  z-index: 2;
  padding: 20px 20px;
  bottom: 0;
  left: 0;
  width: 100%;
  --van-button-default-font-size: 24px;
  --van-button-large-height: 46px;
}
</style>
