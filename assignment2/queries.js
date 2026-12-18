const ottDB = db.getSiblingDB("bdma_a2_075004")
const questions = {
  "P1": {
    "aggregate": "films",
    "pipeline": [
      {
        "$group": {
          "_id": "$category",
          "slots": {
            "$sum": 1
          },
          "hours": {
            "$sum": "$hours"
          }
        }
      },
      {
        "$sort": {
          "_id": 1
        }
      }
    ],
    "cursor": {}
  },
  "P2": {
    "aggregate": "films",
    "pipeline": [
      {
        "$match": {
          "nextId": {
            "$ne": null
          }
        }
      },
      {
        "$lookup": {
          "from": "films",
          "localField": "nextId",
          "foreignField": "_id",
          "as": "following"
        }
      },
      {
        "$group": {
          "_id": {
            "$cond": [
              {
                "$lte": [
                  "$rank",
                  5
                ]
              },
              "1-5",
              "6-10"
            ]
          },
          "eligible": {
            "$sum": 1
          },
          "returned": {
            "$sum": {
              "$size": "$following"
            }
          }
        }
      },
      {
        "$sort": {
          "_id": 1
        }
      }
    ],
    "cursor": {}
  },
  "split": {
    "aggregate": "films",
    "pipeline": [
      {
        "$match": {
          "nextId": {
            "$ne": null
          }
        }
      },
      {
        "$lookup": {
          "from": "films",
          "localField": "nextId",
          "foreignField": "_id",
          "as": "following"
        }
      },
      {
        "$group": {
          "_id": {
            "category": "$category",
            "band": {
              "$cond": [
                {
                  "$lte": [
                    "$rank",
                    5
                  ]
                },
                "1-5",
                "6-10"
              ]
            }
          },
          "eligible": {
            "$sum": 1
          },
          "returned": {
            "$sum": {
              "$size": "$following"
            }
          }
        }
      },
      {
        "$sort": {
          "_id.category": 1,
          "_id.band": 1
        }
      }
    ],
    "cursor": {}
  }
}
const outputs = {}
for (const [key,command] of Object.entries(questions)) {
  const response=ottDB.runCommand(command)
  if(!response.ok) throw Error(response.errmsg)
  outputs[key]=response.cursor.firstBatch
}
for (const row of outputs.P1) row.hours = Number(row.hours)
print(JSON.stringify(outputs,null,2))
