// Run using load("Run_Core.js") from mongosh in this extracted folder.
(() => {
const source = db.getSiblingDB("final-project").getCollection("hotel_bookings_clean");
const queries = [
  ["PS1A",10,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "lead": "$lead_time_category"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "canceledValue": {
        "$sum": {
          "$cond": [
            {
              "$eq": [
                "$cancellation_flag",
                1
              ]
            },
            "$booking_value",
            0
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS1B",6,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "deposit": "$deposit_type"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "completed": {
        "$sum": {
          "$cond": [
            {
              "$eq": [
                "$reservation_status",
                "Check-Out"
              ]
            },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS1C",8,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "prior": {
          "$switch": {
            "branches": [
              {
                "case": {
                  "$eq": [
                    "$previous_cancellations",
                    0
                  ]
                },
                "then": "0"
              },
              {
                "case": {
                  "$eq": [
                    "$previous_cancellations",
                    1
                  ]
                },
                "then": "1"
              },
              {
                "case": {
                  "$lte": [
                    "$previous_cancellations",
                    3
                  ]
                },
                "then": "2-3"
              }
            ],
            "default": "4+"
          }
        }
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "avgLead": {
        "$avg": "$lead_time"
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS2A",52,74485,[
  {
    "$match": {
      "valid_revenue_booking": true
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "month": {
          "$dateToString": {
            "format": "%Y-%m",
            "date": "$arrival_date"
          }
        }
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "weightedADR": {
        "$cond": [
          {
            "$gt": [
              "$nights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$nights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS2B",16,74485,[
  {
    "$match": {
      "valid_revenue_booking": true
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "room": "$reserved_room_type"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "weightedADR": {
        "$cond": [
          {
            "$gt": [
              "$nights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$nights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$setWindowFields": {
      "partitionBy": "$_id.hotel",
      "output": {
        "hotelRevenue": {
          "$sum": "$revenue"
        }
      }
    }
  },
  {
    "$set": {
      "sharePct": {
        "$cond": [
          {
            "$gt": [
              "$hotelRevenue",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  100,
                  {
                    "$divide": [
                      "$revenue",
                      "$hotelRevenue"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS2C",24,35976,[
  {
    "$match": {
      "valid_revenue_booking": true,
      "arrival_date_year": 2016
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "month": "$month_number"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "weightedADR": {
        "$cond": [
          {
            "$gt": [
              "$nights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$nights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$setWindowFields": {
      "partitionBy": "$_id.hotel",
      "output": {
        "annualRevenue": {
          "$sum": "$revenue"
        },
        "annualNights": {
          "$sum": "$nights"
        }
      }
    }
  },
  {
    "$set": {
      "annualADR": {
        "$cond": [
          {
            "$gt": [
              "$annualNights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$annualRevenue",
                      "$annualNights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      },
      "dailyDemand": {
        "$cond": [
          {
            "$gt": [
              {
                "$arrayElemAt": [
                  [
                    0,
                    31,
                    29,
                    31,
                    30,
                    31,
                    30,
                    31,
                    31,
                    30,
                    31,
                    30,
                    31
                  ],
                  "$_id.month"
                ]
              },
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$nights",
                      {
                        "$arrayElemAt": [
                          [
                            0,
                            31,
                            29,
                            31,
                            30,
                            31,
                            30,
                            31,
                            31,
                            30,
                            31,
                            30,
                            31
                          ],
                          "$_id.month"
                        ]
                      }
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      },
      "annualDaily": {
        "$cond": [
          {
            "$gt": [
              366,
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$annualNights",
                      366
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$set": {
      "strategy": {
        "$cond": [
          {
            "$gte": [
              "$dailyDemand",
              "$annualDaily"
            ]
          },
          {
            "$cond": [
              {
                "$gte": [
                  "$weightedADR",
                  "$annualADR"
                ]
              },
              "Strong Performance",
              "Pricing Opportunity"
            ]
          },
          {
            "$cond": [
              {
                "$gte": [
                  "$weightedADR",
                  "$annualADR"
                ]
              },
              "Demand Risk",
              "Promotional Opportunity"
            ]
          }
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS3A",8,74388,[
  {
    "$match": {
      "valid_revenue_booking": true,
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "party": "$guest_category"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      },
      "repeatPct": {
        "$avg": {
          "$multiply": [
            100,
            "$is_repeated_guest"
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS3B",6,74388,[
  {
    "$match": {
      "valid_revenue_booking": true,
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "origin": "$guest_origin"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      },
      "repeatPct": {
        "$avg": {
          "$multiply": [
            100,
            "$is_repeated_guest"
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS3C",15,74388,[
  {
    "$match": {
      "valid_revenue_booking": true,
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "type": "$customer_type",
        "repeat": "$is_repeated_guest"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      },
      "repeatPct": {
        "$avg": {
          "$multiply": [
            100,
            "$is_repeated_guest"
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS4A",9,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "channel": "$distribution_channel"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "completed": {
        "$sum": {
          "$cond": [
            {
              "$eq": [
                "$reservation_status",
                "Check-Out"
              ]
            },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS4B",8,74485,[
  {
    "$match": {
      "valid_revenue_booking": true
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "channel": "$distribution_channel"
      },
      "bookings": {
        "$sum": 1
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "avgStay": {
        "$avg": "$total_nights"
      },
      "avgValue": {
        "$avg": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "weightedADR": {
        "$cond": [
          {
            "$gt": [
              "$nights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$nights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS4C",45,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "channel": "$distribution_channel",
        "segment": "$market_segment"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "revenue": {
        "$sum": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "valuePerReservation": {
        "$cond": [
          {
            "$gt": [
              "$bookings",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$bookings"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS5A",52,74389,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      },
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "month": {
          "$dateToString": {
            "format": "%Y-%m",
            "date": "$arrival_date"
          }
        }
      },
      "bookings": {
        "$sum": 1
      },
      "guests": {
        "$sum": "$total_guests"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "parking": {
        "$sum": "$required_car_parking_spaces"
      },
      "requests": {
        "$sum": "$total_of_special_requests"
      },
      "avgRequests": {
        "$avg": "$total_of_special_requests"
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS5B",14,74389,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      },
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "weekday": {
          "$isoDayOfWeek": "$arrival_date"
        }
      },
      "bookings": {
        "$sum": 1
      },
      "guests": {
        "$sum": "$total_guests"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "parking": {
        "$sum": "$required_car_parking_spaces"
      },
      "requests": {
        "$sum": "$total_of_special_requests"
      },
      "avgRequests": {
        "$avg": "$total_of_special_requests"
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS5C",1580,74389,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      },
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "date": "$arrival_date"
      },
      "bookings": {
        "$sum": 1
      },
      "guests": {
        "$sum": "$total_guests"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "parking": {
        "$sum": "$required_car_parking_spaces"
      },
      "requests": {
        "$sum": "$total_of_special_requests"
      },
      "avgRequests": {
        "$avg": "$total_of_special_requests"
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS6A",2,74486,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel"
      },
      "bookings": {
        "$sum": 1
      },
      "changed": {
        "$sum": {
          "$cond": [
            {
              "$ne": [
                "$assigned_room_type",
                "$reserved_room_type"
              ]
            },
            1,
            0
          ]
        }
      },
      "avgEdits": {
        "$avg": "$booking_changes"
      }
    }
  },
  {
    "$set": {
      "changedPct": {
        "$cond": [
          {
            "$gt": [
              "$bookings",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  100,
                  {
                    "$divide": [
                      "$changed",
                      "$bookings"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS6B",101,74486,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "reserved": "$reserved_room_type",
        "assigned": "$assigned_room_type"
      },
      "bookings": {
        "$sum": 1
      },
      "changed": {
        "$sum": {
          "$cond": [
            {
              "$ne": [
                "$assigned_room_type",
                "$reserved_room_type"
              ]
            },
            1,
            0
          ]
        }
      },
      "avgEdits": {
        "$avg": "$booking_changes"
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS6C",104,74486,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "month": {
          "$dateToString": {
            "format": "%Y-%m",
            "date": "$arrival_date"
          }
        },
        "edited": {
          "$gt": [
            "$booking_changes",
            0
          ]
        }
      },
      "bookings": {
        "$sum": 1
      },
      "changed": {
        "$sum": {
          "$cond": [
            {
              "$ne": [
                "$assigned_room_type",
                "$reserved_room_type"
              ]
            },
            1,
            0
          ]
        }
      },
      "avgEdits": {
        "$avg": "$booking_changes"
      }
    }
  },
  {
    "$set": {
      "changedPct": {
        "$cond": [
          {
            "$gt": [
              "$bookings",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  100,
                  {
                    "$divide": [
                      "$changed",
                      "$bookings"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS7A",2,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "eligible": {
        "$sum": {
          "$cond": [
            "$valid_revenue_booking",
            1,
            0
          ]
        }
      },
      "nights": {
        "$sum": {
          "$cond": [
            "$valid_revenue_booking",
            "$total_nights",
            0
          ]
        }
      },
      "completed": {
        "$sum": {
          "$cond": [
            {
              "$eq": [
                "$reservation_status",
                "Check-Out"
              ]
            },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$set": {
      "weightedADR": {
        "$cond": [
          {
            "$gt": [
              "$nights",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$nights"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS7B",38,119390,[
  {
    "$match": {}
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "channel": "$distribution_channel",
        "lead": "$lead_time_category"
      },
      "bookings": {
        "$sum": 1
      },
      "canceled": {
        "$sum": "$cancellation_flag"
      },
      "noShows": {
        "$sum": "$no_show_flag"
      },
      "cancellationPct": {
        "$avg": {
          "$multiply": [
            100,
            "$cancellation_flag"
          ]
        }
      },
      "revenue": {
        "$sum": "$completed_revenue"
      },
      "eligible": {
        "$sum": {
          "$cond": [
            "$valid_revenue_booking",
            1,
            0
          ]
        }
      },
      "nights": {
        "$sum": {
          "$cond": [
            "$valid_revenue_booking",
            "$total_nights",
            0
          ]
        }
      },
      "completed": {
        "$sum": {
          "$cond": [
            {
              "$eq": [
                "$reservation_status",
                "Check-Out"
              ]
            },
            1,
            0
          ]
        }
      }
    }
  },
  {
    "$set": {
      "valuePerReservation": {
        "$cond": [
          {
            "$gt": [
              "$bookings",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  1,
                  {
                    "$divide": [
                      "$revenue",
                      "$bookings"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]],
  ["PS7C",208,74389,[
  {
    "$match": {
      "reservation_status": "Check-Out",
      "total_nights": {
        "$gt": 0
      },
      "total_guests": {
        "$gt": 0
      }
    }
  },
  {
    "$group": {
      "_id": {
        "hotel": "$hotel",
        "month": {
          "$dateToString": {
            "format": "%Y-%m",
            "date": "$arrival_date"
          }
        },
        "party": "$guest_category"
      },
      "bookings": {
        "$sum": 1
      },
      "guests": {
        "$sum": "$total_guests"
      },
      "nights": {
        "$sum": "$total_nights"
      },
      "parking": {
        "$sum": "$required_car_parking_spaces"
      },
      "requests": {
        "$sum": "$total_of_special_requests"
      },
      "avgRequests": {
        "$avg": "$total_of_special_requests"
      },
      "changed": {
        "$sum": {
          "$cond": [
            {
              "$ne": [
                "$assigned_room_type",
                "$reserved_room_type"
              ]
            },
            1,
            0
          ]
        }
      },
      "avgEdits": {
        "$avg": "$booking_changes"
      },
      "revenue": {
        "$sum": "$completed_revenue"
      }
    }
  },
  {
    "$set": {
      "changedPct": {
        "$cond": [
          {
            "$gt": [
              "$bookings",
              0
            ]
          },
          {
            "$round": [
              {
                "$multiply": [
                  100,
                  {
                    "$divide": [
                      "$changed",
                      "$bookings"
                    ]
                  }
                ]
              },
              2
            ]
          },
          null
        ]
      }
    }
  },
  {
    "$sort": {
      "_id": 1
    }
  }
]]
];
let failures=0;
for (const [id,expected,base,pipeline] of queries) {
 const rows=source.aggregate(pipeline).toArray();
 const n=rows.reduce((s,r)=>s+Number(r.bookings),0);
 const ok=rows.length===expected && n===base;
 if(!ok) failures++;
 print(id+' '+(ok?'PASS':'CHECK')+' groups='+rows.length+'/'+expected+' bookings='+n+'/'+base);
}
if(failures) throw Error(failures+' reconciliation checks failed');
})();
