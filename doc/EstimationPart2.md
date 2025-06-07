# EstimationPart2.md

# Project Estimation part 2

Goal of this document is to compare actual effort and size of the project, vs the estimates made in task1.

## Computation of size

To compute the lines of code use cloc  
To install cloc:  
 `npm install -g cloc`  
On Windows, also a perl interpreter needs to be installed. You find it here https://strawberryperl.com/  
To run cloc  
 `cloc <directory containing ts files> --include-lang=TypeScript`  
As a result of cloc collect the _code_ value (rightmost column of the result table)

Compute two separate values of size

- LOC of production code `cloc <Geocontrol\src> --include-lang=TypeScript`
- LOC of test code `cloc <GeoControl\test> --include-lang=TypeScript`

## Computation of effort

From timesheet.md sum all effort spent, in **ALL** activities (task1, task2, task3) at the end of the project on June 7. Exclude task4

Total effort from timesheet (all activities combined): **488 person-hours**

## Computation of productivity

productivity = ((LOC of production code) + (LOC of test code)) / effort

## Comparison

|                      | Estimated (end of task 1) | Actual (June 7, end of task 3) |
| -------------------- | ------------------------- | ------------------------------ |
| production code size | 4800                      | 2515                           |
| test code size       | n/a                       | 7329                           |
| total size           | ~8000                     | 9844                           |
| effort               | 510 person-hours          | 488 person-hours               |
| productivity         | ~9.4 loc/hour             | (9844 / 488) ≈ 20.16 loc/hour  |

Report, as estimate of effort, the value obtained via activity decomposition technique.
