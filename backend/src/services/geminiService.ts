import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeminiPredictionRequest, GeminiPredictionResponse, ILocation } from '../types';
import { Incident, AIPrediction } from '../models';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export class GeminiService {
  private model;

  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async predictDangerZone(request: GeminiPredictionRequest): Promise<GeminiPredictionResponse> {
    try {
      const { location, historicalData, timeOfDay, dayOfWeek } = request;

      // Get recent incidents near this location
      const recentIncidents = await this.getRecentIncidents(location, 2000); // 2km radius

      // Build prompt for Gemini
      const prompt = this.buildDangerPredictionPrompt(
        location,
        recentIncidents,
        timeOfDay,
        dayOfWeek
      );

      // Get prediction from Gemini
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Parse response
      return this.parsePredictionResponse(text);
    } catch (error) {
      console.error('Error predicting danger zone:', error);
      throw new Error('Failed to predict danger zone');
    }
  }

  async analyzeRouteSafety(waypoints: ILocation[]): Promise<GeminiPredictionResponse> {
    try {
      // Get incidents along the route
      const incidentsAlongRoute = await this.getIncidentsAlongRoute(waypoints);

      // Get AI predictions for each segment
      const predictions = await AIPrediction.find({
        type: 'danger_zone',
        generatedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
      });

      // Build prompt
      const prompt = this.buildRouteSafetyPrompt(waypoints, incidentsAlongRoute, predictions);

      // Get analysis from Gemini
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parsePredictionResponse(text);
    } catch (error) {
      console.error('Error analyzing route safety:', error);
      throw new Error('Failed to analyze route safety');
    }
  }

  async detectIncidentPatterns(timeRange: number = 30): Promise<any> {
    try {
      // Get incidents from the last N days
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeRange);

      const incidents = await Incident.find({
        timestamp: { $gte: startDate }
      }).lean();

      // Build prompt for pattern detection
      const prompt = this.buildPatternDetectionPrompt(incidents);

      // Get analysis from Gemini
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parsePatternResponse(text);
    } catch (error) {
      console.error('Error detecting incident patterns:', error);
      throw new Error('Failed to detect incident patterns');
    }
  }

  private async getRecentIncidents(location: ILocation, radiusMeters: number) {
    const incidents = await Incident.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [location.lng, location.lat]
          },
          $maxDistance: radiusMeters
        }
      },
      timestamp: {
        $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) // Last 90 days
      }
    }).lean();

    return incidents;
  }

  private async getIncidentsAlongRoute(waypoints: ILocation[]) {
    // Simplified: Check for incidents near each waypoint
    const allIncidents = [];
    for (const point of waypoints) {
      const incidents = await this.getRecentIncidents(point, 500); // 500m radius
      allIncidents.push(...incidents);
    }
    return allIncidents;
  }

  private buildDangerPredictionPrompt(
    location: ILocation,
    incidents: any[],
    timeOfDay?: string,
    dayOfWeek?: string
  ): string {
    return `
You are a safety prediction AI. Analyze the following data and provide a risk assessment.

Location: Latitude ${location.lat}, Longitude ${location.lng}
Time of Day: ${timeOfDay || 'Unknown'}
Day of Week: ${dayOfWeek || 'Unknown'}

Recent Incidents in this area (last 90 days):
${incidents.length === 0 ? 'No recent incidents' : incidents.map((inc, idx) =>
  `${idx + 1}. Type: ${inc.type}, Severity: ${inc.severity}, Date: ${inc.timestamp}`
).join('\n')}

Based on this data, provide:
1. Risk Score (0-100, where 100 is highest risk)
2. Confidence Level (0-100)
3. Key Risk Factors (list 3-5 factors)
4. Safety Recommendations (list 3-5 recommendations)

Format your response as JSON:
{
  "riskScore": number,
  "confidence": number,
  "factors": ["factor1", "factor2", ...],
  "recommendations": ["rec1", "rec2", ...]
}
`;
  }

  private buildRouteSafetyPrompt(
    waypoints: ILocation[],
    incidents: any[],
    predictions: any[]
  ): string {
    return `
You are a route safety analysis AI. Analyze the following route and provide a safety assessment.

Route Waypoints:
${waypoints.map((wp, idx) => `${idx + 1}. Lat: ${wp.lat}, Lng: ${wp.lng}`).join('\n')}

Recent Incidents Along Route:
${incidents.length === 0 ? 'No recent incidents' : incidents.slice(0, 10).map((inc, idx) =>
  `${idx + 1}. Type: ${inc.type}, Severity: ${inc.severity}`
).join('\n')}

AI Danger Zone Predictions:
${predictions.length === 0 ? 'No recent predictions' : predictions.slice(0, 5).map((pred, idx) =>
  `${idx + 1}. Risk: ${pred.value}, Confidence: ${pred.confidence}`
).join('\n')}

Provide:
1. Overall Route Risk Score (0-100)
2. Confidence Level (0-100)
3. High-Risk Segments (if any)
4. Alternative Route Suggestions
5. Safety Tips

Format as JSON:
{
  "riskScore": number,
  "confidence": number,
  "factors": ["factor1", "factor2", ...],
  "recommendations": ["rec1", "rec2", ...]
}
`;
  }

  private buildPatternDetectionPrompt(incidents: any[]): string {
    return `
You are a crime pattern detection AI. Analyze the following incidents and identify patterns.

Total Incidents: ${incidents.length}

Incidents by Type:
${this.groupIncidentsByType(incidents)}

Incidents by Time:
${this.groupIncidentsByTime(incidents)}

Identify:
1. Common patterns (time, location, type)
2. High-risk time periods
3. High-risk areas
4. Trend analysis (increasing/decreasing)
5. Recommendations for prevention

Format as JSON with your findings.
`;
  }

  private groupIncidentsByType(incidents: any[]): string {
    const grouped: { [key: string]: number } = {};
    incidents.forEach(inc => {
      grouped[inc.type] = (grouped[inc.type] || 0) + 1;
    });
    return Object.entries(grouped)
      .map(([type, count]) => `${type}: ${count}`)
      .join('\n');
  }

  private groupIncidentsByTime(incidents: any[]): string {
    const hours: { [key: number]: number } = {};
    incidents.forEach(inc => {
      const hour = new Date(inc.timestamp).getHours();
      hours[hour] = (hours[hour] || 0) + 1;
    });
    return Object.entries(hours)
      .sort(([a], [b]) => Number(a) - Number(b))
      .slice(0, 5)
      .map(([hour, count]) => `${hour}:00 - ${count} incidents`)
      .join('\n');
  }

  private parsePredictionResponse(text: string): GeminiPredictionResponse {
    try {
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          riskScore: parsed.riskScore || 0,
          confidence: parsed.confidence || 0,
          factors: parsed.factors || [],
          recommendations: parsed.recommendations || []
        };
      }
    } catch (error) {
      console.error('Error parsing Gemini response:', error);
    }

    // Fallback response
    return {
      riskScore: 50,
      confidence: 50,
      factors: ['Unable to analyze data'],
      recommendations: ['Stay alert and aware of your surroundings']
    };
  }

  private parsePatternResponse(text: string): any {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('Error parsing pattern response:', error);
    }
    return { patterns: [], insights: [] };
  }
}

export default new GeminiService();
